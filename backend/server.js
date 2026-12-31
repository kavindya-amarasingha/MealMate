const express = require('express')
const mysql = require('mysql2/promise')
const cors = require('cors')
require('dotenv').config()
const nodemailer = require('nodemailer')
const crypto = require('crypto')

const app = express()

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

app.use(cors())
app.use(express.json())

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
})

app.get('/', (req, res) => {
  res.send('MealMate Backend Server is Running!')
})

app.get('/test-db', async (req, res) => {
  try {
    const connection = await db.getConnection()
    connection.release()
    res.send('MySQL Database Connected Successfully!')
  } catch (error) {
    console.error(error)
    res.status(500).send('Database Connection Failed!')
  }
})


app.post('/signup', async (req, res) => {
  try {
    const { full_name, email, password, phone, role } = req.body

    if (!full_name || !email || !password || !phone || !role) {
      return res.status(400).json({
        message: 'Please fill all fields'
      })
    }

const allowedRoles = [
  'student',
  'lecturer',
  'canteen_staff',
  'other'
]

if (!allowedRoles.includes(role)) {
  return res.status(400).json({
    message: 'Invalid user role'
  })
}
    const hashedPassword = await require('bcryptjs').hash(password, 10)

    const [result] = await db.execute(
      `INSERT INTO users
       (full_name, email, password, phone, role)
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, hashedPassword, phone, role]
    )

    res.status(201).json({
      message: 'Account created successfully!',
      user_id: result.insertId
    })

  } catch (error) {
    console.error(error)

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Email already exists'
      })
    }

    res.status(500).json({
      message: 'Account creation failed'
    })
  }
})
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password'
      })
    }

    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    )

    if (users.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const user = users[0]

    const isMatch = await require('bcryptjs').compare(
      password,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    res.json({
      message: 'Login successful!',
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Login failed'
    })
  }
})
app.get('/check-orders', (req, res) => {
  res.send('Orders route check successful!')
})
app.post('/orders', async (req, res) => {
  const connection = await db.getConnection()

  try {
const {
  user_id,
  food_id,
  quantity,
  pickup_time,
  payment_method
} = req.body

    if (!user_id || !food_id || !quantity || !pickup_time || !payment_method) {
      return res.status(400).json({
        message: 'Please provide all order details'
      })
    }

    await connection.beginTransaction()

    const [foods] = await connection.execute(
      'SELECT food_id, price, availability FROM food_items WHERE food_id = ?',
      [food_id]
    )

    if (foods.length === 0 || !foods[0].availability) {
      throw new Error('Food is not available')
    }

    const price = Number(foods[0].price)
    const subtotal = price * quantity

    const [order] = await connection.execute(
  `INSERT INTO orders
  (user_id, pickup_time, total_amount, order_status, payment_method, payment_status)
  VALUES (?, ?, ?, 'pending', ?, ?)`,
  [user_id, pickup_time, subtotal, payment_method, 'Pending']
)
    await connection.execute(
      `INSERT INTO order_items
       (order_id, food_id, quantity, unit_price, subtotal)
       VALUES (?, ?, ?, ?, ?)`,
      [order.insertId, food_id, quantity, price, subtotal]
    )

    await connection.commit()

    res.status(201).json({
      message: 'Order placed successfully!',
      order_id: order.insertId
    })

  } catch (error) {
    await connection.rollback()
    console.error(error)

    res.status(500).json({
      message: error.message
    })

  } finally {
    connection.release()
  }
})


app.get('/my-orders/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params

    const [orders] = await db.execute(
      `SELECT
        o.order_id,
        o.pickup_time,
        o.total_amount,
        o.order_status,
        o.payment_method,
o.payment_status,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        f.food_name AS food_name
      FROM orders o
      JOIN order_items oi ON o.order_id = oi.order_id
      JOIN food_items f ON oi.food_id = f.food_id
      WHERE o.user_id = ?
      ORDER BY o.order_id DESC`,
      [user_id]
    )

    const groupedOrders = {}

    orders.forEach(order => {
      if (!groupedOrders[order.order_id]) {
        groupedOrders[order.order_id] = {
          order_id: order.order_id,
          pickup_time: order.pickup_time,
          total_amount: order.total_amount,
         order_status: order.order_status,
payment_method: order.payment_method,
payment_status: order.payment_status,
items: []
        }
      }

      groupedOrders[order.order_id].items.push({
        food_name: order.food_name,
        quantity: order.quantity,
        unit_price: order.unit_price,
        subtotal: order.subtotal
      })
    })

    res.json(Object.values(groupedOrders))

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})

// Get all orders for Canteen Staff
app.get('/staff/orders', async (req, res) => {
  try {
    const [orders] = await db.execute(
      `SELECT
        o.order_id,
        u.full_name,
        o.pickup_time,
        o.total_amount,
        o.order_status,
        o.payment_method,
o.payment_status,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        f.food_name
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      JOIN order_items oi ON o.order_id = oi.order_id
      JOIN food_items f ON oi.food_id = f.food_id
      ORDER BY o.order_id DESC`
    )

    const groupedOrders = {}

    orders.forEach(order => {
      if (!groupedOrders[order.order_id]) {
        groupedOrders[order.order_id] = {
          order_id: order.order_id,
          full_name: order.full_name,
          pickup_time: order.pickup_time,
          total_amount: order.total_amount,
         order_status: order.order_status,
payment_method: order.payment_method,
payment_status: order.payment_status,
items: []
        }
      }

      groupedOrders[order.order_id].items.push({
        food_name: order.food_name,
        quantity: order.quantity,
        unit_price: order.unit_price,
        subtotal: order.subtotal
      })
    })

    res.json(Object.values(groupedOrders))

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})

// Update Order Status
app.put('/orders/:order_id/status', async (req, res) => {
  try {
    const { order_id } = req.params
    const { order_status } = req.body

    const allowedStatuses = [
      'pending',
      'preparing',
      'ready',
      'completed'
    ]

    if (!allowedStatuses.includes(order_status)) {
      return res.status(400).json({
        message: 'Invalid order status'
      })
    }

    await db.execute(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      [order_status, order_id]
    )

    res.json({ message: 'Order status updated successfully!' })

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})

// Update Payment Status
app.put('/orders/:order_id/payment-status', async (req, res) => {
  try {
    const { order_id } = req.params
    const { payment_status } = req.body

    const allowedPaymentStatuses = ['Pending', 'Paid']

    if (!allowedPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({
        message: 'Invalid payment status'
      })
    }

    await db.execute(
      'UPDATE orders SET payment_status = ? WHERE order_id = ?',
      [payment_status, order_id]
    )

    res.json({
      message: 'Payment status updated successfully!'
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: error.message
    })
  }
})

// Add New Food Item
app.post('/food-items', async (req, res) => {
  try {
    const { category_id, food_name, description, price } = req.body

    await db.execute(
      `INSERT INTO food_items
      (category_id, food_name, description, price, availability)
      VALUES (?, ?, ?, ?, 1)`,
      [category_id, food_name, description, price]
    )

    res.json({ message: 'Food item added successfully!' })

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})
// Get All Food Items
app.get('/food-items', async (req, res) => {
  try {
const [foods] = await db.execute(
`SELECT
    f.food_id,
    f.food_name,
    f.description,
    f.price,
    f.availability,
    f.category_id,
    c.category_name AS subcategory,
    p.category_name AS main_category
 FROM food_items f
 LEFT JOIN food_categories c
    ON f.category_id = c.category_id
 LEFT JOIN food_categories p
    ON c.parent_category_id = p.category_id
 ORDER BY p.category_name, c.category_name, f.food_id DESC`
    )

    res.json(foods)

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})



// Update Food Price
app.put('/food-items/:food_id/price', async (req, res) => {
  try {
    const { food_id } = req.params
    const { price } = req.body

    if (price <= 0) {
      return res.status(400).json({
        message: 'Price must be greater than zero'
      })
    }

    await db.execute(
      'UPDATE food_items SET price = ? WHERE food_id = ?',
      [price, food_id]
    )

    res.json({ message: 'Food price updated successfully!' })

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})

// Update Food Availability
app.put('/food-items/:food_id/availability', async (req, res) => {
  try {
    const { food_id } = req.params
    const { availability } = req.body

    if (![0, 1].includes(Number(availability))) {
      return res.status(400).json({
        message: 'Invalid availability'
      })
    }

    await db.execute(
      'UPDATE food_items SET availability = ? WHERE food_id = ?',
      [Number(availability), food_id]
    )

    res.json({
      message: 'Food availability updated successfully!'
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
})
const PORT = 5000

app.get('/admin/users', async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT user_id, full_name, email, phone, role, created_at
       FROM users
       ORDER BY user_id DESC`
    )

    res.json(users)

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to load users'
    })
  }
})

app.get('/admin/sales-summary', async (req, res) => {
  try {
    const [summary] = await db.execute(`
      SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(
          CASE
            WHEN order_status = 'completed'
            THEN total_amount
            ELSE 0
          END
        ), 0) AS total_sales,
        SUM(
          CASE
            WHEN order_status = 'completed'
            THEN 1 ELSE 0
          END
        ) AS completed_orders,
        SUM(
          CASE
            WHEN order_status = 'pending'
            THEN 1 ELSE 0
          END
        ) AS pending_orders
      FROM orders
    `)

    res.json(summary[0])

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to load sales summary'
    })
  }
})
app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      })
    }

    const [users] = await db.execute(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    )

    if (users.length === 0) {
      return res.json({
        message: 'If the account exists, an OTP will be sent.'
      })
    }

    const otp = crypto.randomInt(100000, 1000000).toString()

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')

    await db.execute(
      `INSERT INTO password_reset_otps
       (email, otp_hash, expires_at, attempts)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 0)
       ON DUPLICATE KEY UPDATE
       otp_hash = VALUES(otp_hash),
       expires_at = VALUES(expires_at),
       attempts = 0`,
      [email, otpHash]
    )

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'MealMate Password Reset OTP',
      text: `Your MealMate password reset OTP is ${otp}. It expires in 5 minutes.`
    })

    res.json({
      message: 'If the account exists, an OTP will be sent.'
    })

  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({
      message: 'Failed to send OTP'
    })
  }
})
app.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: 'All fields are required'
      })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters'
      })
    }

    const [records] = await db.execute(
      'SELECT * FROM password_reset_otps WHERE email = ?',
      [email]
    )

    if (records.length === 0) {
      return res.status(400).json({
        message: 'Invalid or expired OTP'
      })
    }

    const record = records[0]

    if (record.attempts >= 5) {
      return res.status(400).json({
        message: 'Too many attempts. Request a new OTP.'
      })
    }

    if (new Date(record.expires_at) <= new Date()) {
      return res.status(400).json({
        message: 'OTP has expired'
      })
    }

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')

    if (otpHash !== record.otp_hash) {
      await db.execute(
        'UPDATE password_reset_otps SET attempts = attempts + 1 WHERE email = ?',
        [email]
      )

      return res.status(400).json({
        message: 'Incorrect OTP'
      })
    }

    const bcrypt = require('bcryptjs')
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await db.execute(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, email]
    )

    await db.execute(
      'DELETE FROM password_reset_otps WHERE email = ?',
      [email]
    )

    res.json({
      message: 'Password reset successful'
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to reset password'
    })
  }
})

app.post('/event-requests', async (req, res) => {
  try {
    const {
      user_id,
      event_name,
      event_date,
      number_of_people,
      food_requirements,
      special_notes
    } = req.body

    if (
      !user_id ||
      !event_name ||
      !event_date ||
      !number_of_people
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      })
    }

    const [result] = await db.execute(
      `INSERT INTO event_requests
       (user_id, event_name, event_date, number_of_people,
        food_requirements, special_notes, request_status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        user_id,
        event_name,
        event_date,
        number_of_people,
        food_requirements || '',
        special_notes || ''
      ]
    )

    res.status(201).json({
      message: 'Event request submitted successfully!',
      request_id: result.insertId
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to submit event request'
    })
  }
})
app.get('/event-requests', async (req, res) => {
  try {
    const [requests] = await db.execute(
      `SELECT 
        er.*,
        u.full_name,
        u.email
       FROM event_requests er
       JOIN users u ON er.user_id = u.user_id
       ORDER BY er.created_at DESC`
    )

    res.json(requests)

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to load event requests'
    })
  }
})

app.put('/event-requests/:request_id/status', async (req, res) => {
  try {
    const { status } = req.body
    const { request_id } = req.params

    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid request status'
      })
    }

    const [result] = await db.execute(
      `UPDATE event_requests
       SET request_status = ?
       WHERE request_id = ?`,
      [status, request_id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Event request not found'
      })
    }

    res.json({
      message: `Event request ${status} successfully`
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to update event request'
    })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MealMate Server running on port ${PORT}`)
})