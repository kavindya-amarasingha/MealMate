import './App.css'
import { useState } from 'react'
import { useEffect } from 'react'

function App() {
  const [page, setPage] = useState('home')

  const [user, setUser] = useState(null)

  const [selectedFood, setSelectedFood] = useState(null)
  const [orders, setOrders] = useState([])
  const [staffOrders, setStaffOrders] = useState([])
  const [users, setUsers] = useState([])
  const [sales, setSales] = useState(null)
  const [foods, setFoods] = useState([])
  const [foodName, setFoodName] = useState('')
const [foodDescription, setFoodDescription] = useState('')
const [foodPrice, setFoodPrice] = useState('')
const [foodCategory, setFoodCategory] = useState('1')
const [forgotEmail, setForgotEmail] = useState('')
const [otp, setOtp] = useState('')
const [newPassword, setNewPassword] = useState('')
const [resetStep, setResetStep] = useState(1)
const [eventName, setEventName] = useState('')
const [eventDate, setEventDate] = useState('')
const [numberOfPeople, setNumberOfPeople] = useState('')
const [foodRequirements, setFoodRequirements] = useState('')
const [specialNotes, setSpecialNotes] = useState('')
const [eventRequests, setEventRequests] = useState([])
const [paymentMethod, setPaymentMethod] = useState('Cash on Pickup')
  const loadOrders = async () => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/my-orders/${user.user_id}`
    )

    const data = await response.json()

    if (response.ok) {
      setOrders(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load order history')
  }
}
const loadFoods = async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/food-items'
    )

    const data = await response.json()

    if (response.ok) {
      setFoods(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load food items')
  }
}

    const handleSignup = async (e) => {
    e.preventDefault()

    const form = e.target

    const userData = {
      full_name: form.full_name.value,
      email: form.email.value,
      phone: form.phone.value,
      password: form.password.value,
      role: form.role.value
    }

    try {
      const response = await fetch('http://localhost:5000/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      })

      const data = await response.json()

      alert(data.message)

      if (response.ok) {
        setPage('login')
      }
    } catch (error) {
      alert('Server connection failed!')
    }
  }
  const handleLogin = async (e) => {
    e.preventDefault()

    const form = e.target

    const loginData = {
      email: form.email.value,
      password: form.password.value
    }

    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      })

      const data = await response.json()

      alert(data.message)

      if (response.ok) {
  setUser(data.user)
  setPage('dashboard')
}

    } catch (error) {
      alert('Server connection failed!')
    }
  }
  const handleForgotPassword = async (e) => {
  e.preventDefault()

  try {
    const response = await fetch(
      'http://127.0.0.1:5000/forgot-password',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: forgotEmail
        })
      }
    )

    const data = await response.json()

    alert(data.message)

    if (response.ok) {
      setResetStep(2)
    }

  } catch (error) {
    console.error(error)
    alert('Failed to send OTP')
  }
}
const handleResetPassword = async (e) => {
  e.preventDefault()

  try {
    const response = await fetch(
      'http://127.0.0.1:5000/reset-password',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: forgotEmail,
          otp: otp,
          newPassword: newPassword
        })
      }
    )

    const data = await response.json()

    alert(data.message)

    if (response.ok) {
      setResetStep(1)
      setForgotEmail('')
      setOtp('')
      setNewPassword('')
      setPage('home')
    }

  } catch (error) {
    console.error(error)
    alert('Failed to reset password')
  }
}
const handleEventRequest = async (e) => {
  e.preventDefault()

  try {
    const response = await fetch(
      'http://127.0.0.1:5000/event-requests',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.user_id,
          event_name: eventName,
          event_date: eventDate,
          number_of_people: Number(numberOfPeople),
          food_requirements: foodRequirements,
          special_notes: specialNotes
        })
      }
    )

    const data = await response.json()

    alert(data.message)

    if (response.ok) {
      setEventName('')
      setEventDate('')
      setNumberOfPeople('')
      setFoodRequirements('')
      setSpecialNotes('')
    }

  } catch (error) {
    console.error(error)
    alert('Failed to submit event request')
  }
}

  const handlePlaceOrder = async () => {
    


    try {
      const pickupTime = new Date(Date.now() + 60 * 60 * 1000)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ')

      const response = await fetch('http://127.0.0.1:5000/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.user_id,
          food_id: selectedFood,
          quantity: 1,
          pickup_time: pickupTime,
payment_method: paymentMethod
        })
      })

      const data = await response.json()
      alert(data.message)

    } catch (error) {
      alert('Order connection failed!')
      console.error(error)
    }
  }

  const loadStaffOrders = async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/staff/orders'
    )

    const data = await response.json()

    if (response.ok) {
      setStaffOrders(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load staff orders')
  }
}
const loadUsers = async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/admin/users'
    )

    const data = await response.json()

    if (response.ok) {
      setUsers(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load users')
  }
}
const loadSales = async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/admin/sales-summary'
    )

    const data = await response.json()

    if (response.ok) {
      setSales(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load sales summary')
  }
}

const loadEventRequests = async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/event-requests'
    )

    const data = await response.json()

    if (response.ok) {
      setEventRequests(data)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to load event requests')
  }
}

const updateEventRequestStatus = async (request_id, status) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/event-requests/${request_id}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert(data.message)
      loadEventRequests()
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update event request')
  }
}

const updateOrderStatus = async (order_id, order_status) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/orders/${order_id}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ order_status })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Order status updated successfully!')
      loadStaffOrders()
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update order status')
  }
}
const updatePaymentStatus = async (order_id, payment_status) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/orders/${order_id}/payment-status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ payment_status })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Payment status updated successfully!')
      loadStaffOrders()
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update payment status')
  }
}
const updateFoodPrice = async (food_id, price) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/food-items/${food_id}/price`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ price: Number(price) })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Food price updated successfully!')
      loadFoods()
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update food price')
  }
}
const updateFoodAvailability = async (food_id, availability) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/food-items/${food_id}/availability`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ availability })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Food availability updated successfully!')
      loadFoods()
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update food availability')
  }
}
const handleAddFood = async (e) => {
  e.preventDefault()

  try {
    const response = await fetch(
      'http://127.0.0.1:5000/food-items',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category_id: Number(foodCategory),
          food_name: foodName,
          description: foodDescription,
          price: Number(foodPrice)
        })
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Food item added successfully!')
      setFoodName('')
      setFoodDescription('')
      setFoodPrice('')
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error(error)
    alert('Failed to add food item')
  }
}
useEffect(() => {
  if (page === 'dashboard' && user?.role === 'student') {
    loadFoods()
  }
}, [page, user])

  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">🍽️ MealMate</h2>

        <div className="nav-links">
          <a href="#home" onClick={() => setPage('home')}>Home</a>
          <a href="#menu" onClick={() => setPage('home')}>Food Menu</a>
          <a href="#about" onClick={() => setPage('home')}>About</a>
        </div>

        <div className="nav-buttons">
  {user ? (
    <>
      <button
        className="login-btn"
        onClick={() => setPage('dashboard')}
      >
        Dashboard
      </button>

      <button
        className="signup-btn"
       onClick={() => {
  setUser(null)
  setPage('home')
}}
      >
        Logout
      </button>
    </>
  ) : (
    <>
      <button
        className="login-btn"
        onClick={() => setPage('login')}
      >
        Login
      </button>

      <button
        className="signup-btn"
        onClick={() => setPage('signup')}
      >
        Sign Up
      </button>
    </>
  )}
</div>
      </nav>

      {page === 'login' && (
        <section className="login-section">
          <div className="login-card">
            <h2>Welcome Back! 👋</h2>
            <p>Login to your MealMate account</p>

            <form onSubmit={handleLogin}>
  <label>Email Address</label>
  <input
    name="email"
    type="email"
    placeholder="Enter your email"
    required
  />

  <label>Password</label>
  <input
    name="password"
    type="password"
    placeholder="Enter your password"
    required
  />

  <button type="submit" className="order-btn">
    Login
  </button>
</form>
<p>
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault()
      setResetStep(1)
      setPage('forgot')
    }}
  >
    <span className="forgot-link">Forgot Password?</span>
  </a>
</p>


            <p className="back-text">
              Don't have an account?{' '}
              <a href="#" onClick={() => setPage('signup')}>Sign Up</a>
            </p>

            <button className="back-btn" onClick={() => setPage('home')}>
              ← Back to Home
            </button>
          </div>
        </section>
      )}

      {page === 'signup' && (
        <section className="login-section">
          <div className="login-card">
            <h2>Create Account 🎉</h2>
            <p>Join MealMate today!</p>

            <form onSubmit={handleSignup}>
              <label>Full Name</label>
              <input name="full_name" type="text" placeholder="Enter your full name" required />

              <label>Email Address</label>
             <input name="email" type="email" placeholder="Enter your email" required />

              <label>Phone Number</label>
              <input name="phone" type="tel" placeholder="Enter your phone number" required />

              <label>Password</label>
             <input name="password" type="password" placeholder="Create a password" required />

              
<label>User Role</label>
<select name="role" required defaultValue="">
  <option value="" disabled>Select your role</option>
  <option value="student">Student</option>
  <option value="lecturer">Lecturer</option>
  <option value="canteen_staff">Canteen Staff</option>
  <option value="other">Other</option>
</select>


              <button type="submit" className="order-btn">
                Create Account
              </button>
            </form>

            <p className="back-text">
              Already have an account?{' '}
              <a href="#" onClick={() => setPage('login')}>Login</a>
            </p>

            <button className="back-btn" onClick={() => setPage('home')}>
              ← Back to Home
            </button>
          </div>
        </section>
      )}
{page === 'forgot' && (
  <section className="login-section">
    <div className="login-card">
      <h2>🔐 Forgot Password?</h2>
      <p>Reset your MealMate password</p>

      {resetStep === 1 && (
        <form onSubmit={handleForgotPassword}>
          <label>Email Address</label>
          <input
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="Enter your registered email"
            required
          />

          <button type="submit" className="order-btn">
            Send OTP
          </button>
        </form>
      )}

      {resetStep === 2 && (
        <form onSubmit={handleResetPassword}>
          <label>Enter OTP</label>
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6 digit OTP"
            maxLength={6}
            required
          />

          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            minLength={8}
            required
          />

          <button type="submit" className="order-btn">
            Reset Password
          </button>
        </form>
      )}

      <button
        className="back-btn"
        onClick={() => setPage('login')}
      >
        ← Back to Login
      </button>
    </div>
  </section>
)}


{page === 'dashboard' && user && (
  <section className="login-section">
    <div className="login-card">
      <h2>Welcome, {user.full_name}! 👋</h2>
      <p>Welcome to your MealMate Dashboard</p>

      <h3>Your Account Details</h3>

      <p><strong>Name:</strong> {user.full_name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>

{user.role === 'student' && (
  <div className="student-dashboard">
    <h3>🎓 Student Dashboard</h3>

    <h3>🎉 Request Food for an Event</h3>

<form className="event-request-form" onSubmit={handleEventRequest}>
  <div className="event-form-heading">
  <div className="event-icon">🍽️</div>
  <h2>Plan Your Special Event</h2>
  <p>
    Let MealMate take care of the food while you enjoy your special day.
  </p>
</div>

  <label>Event Name</label>
  <input
    type="text"
    value={eventName}
    onChange={(e) => setEventName(e.target.value)}
    required
  />

  <label>Event Date</label>
  <input
    type="date"
    value={eventDate}
    onChange={(e) => setEventDate(e.target.value)}
    required
  />

  <label>Number of People</label>
  <input
    type="number"
    value={numberOfPeople}
    onChange={(e) => setNumberOfPeople(e.target.value)}
    min="1"
    required
  />

  <label>Food Requirements</label>
  <textarea
    value={foodRequirements}
    onChange={(e) => setFoodRequirements(e.target.value)}
  />

  <label>Special Notes</label>
  <textarea
    value={specialNotes}
    onChange={(e) => setSpecialNotes(e.target.value)}
  />

  <button type="submit">
    Submit Event Request
  </button>

</form>

<h3>🍽️ Available Food Menu</h3>


<div className="food-menu-categories">
  {Object.entries(
    foods.reduce((groups, food) => {
      const main = food.main_category || 'Other';
      const sub = food.subcategory || 'Other';

      if (!groups[main]) {
        groups[main] = {};
      }

      if (!groups[main][sub]) {
        groups[main][sub] = [];
      }

      groups[main][sub].push(food);

      return groups;
    }, {})
  ).map(([mainCategory, subcategories]) => (
    <div className="menu-main-category" key={mainCategory}>
      <h2>{mainCategory}</h2>

     <div className="food-grid">
  {Object.values(subcategories).flat().map((food) => (
    <div className="food-card" key={food.food_id}>
      <h3>{food.food_name}</h3>
      <p>{food.description}</p>
      <p>Rs. {food.price}</p>

      <p>
        {food.availability === 1
          ? 'Available'
          : 'Unavailable'}
      </p>

      <button
        disabled={food.availability !== 1}
        onClick={() => setSelectedFood(food.food_id)}
      >
        {food.availability === 1
          ? 'Order Now'
          : 'Unavailable'}
      </button>
    </div>
  ))}
</div>
    </div>
  ))}
</div>

      




{selectedFood && (
  <div className="food-card">
    <h3>🛒 Your Selected Food</h3>
    
    <p>Do you want to order this food?</p>
<p>
  {foods.find(food => food.food_id === selectedFood)?.food_name}
</p>
<label>Payment Method:</label>

<select
  value={paymentMethod}
  onChange={(e) => setPaymentMethod(e.target.value)}
>
  <option value="Cash on Pickup">Cash on Pickup</option>
  <option value="Online Payment (Demo)">Online Payment (Demo)</option>
</select>

    <button onClick={handlePlaceOrder}>
      Confirm Order
    </button>
  </div>
)}
<button onClick={loadOrders}
>
  📋 View My Order History
</button>

{orders.length > 0 && (
  <div className="food-card">
    <h3>📋 My Order History</h3>

{orders.map((order) => (
  <div className="food-card" key={order.order_id}>
    <hr />
    <h3>🛒 Order ID: {order.order_id}</h3>

    {order.items.map((item, index) => (
      <div key={index}>
        <p><strong>Food:</strong> {item.food_name}</p>
        <p><strong>Quantity:</strong> {item.quantity}</p>
        <p><strong>Price:</strong> Rs. {item.unit_price}</p>
        <p><strong>Subtotal:</strong> Rs. {item.subtotal}</p>
      </div>
    ))}

    <p><strong>Total:</strong> Rs. {order.total_amount}</p>
    <p><strong>Status:</strong> {order.order_status}</p>
    <p><strong>Payment Method:</strong> {order.payment_method}</p>
<p><strong>Payment Status:</strong> {order.payment_status}</p>
  </div>
))}

  </div>
)}
</div>
)}

     {user.role === 'canteen_staff' && (
  <div>
    <h3>👨‍🍳 Canteen Staff Dashboard</h3>
    <h4>🍽️ Manage Food Menu</h4>

<button onClick={loadFoods}>
  View All Food Items
</button>

{foods.map((food) => (
  <div className="food-card" key={food.food_id}>
    <h3>{food.food_name}</h3>
    <p>{food.description}</p>
    <p>Price: Rs. {food.price}</p>
    <input
  type="number"
  placeholder="New Price"
  id={`price-${food.food_id}`}
/>

<button onClick={() => {
  const newPrice = document.getElementById(`price-${food.food_id}`).value
  updateFoodPrice(food.food_id, newPrice)
}}>
  Update Price
</button>
    <p>
      Availability: {food.availability === 1 ? 'Available' : 'Unavailable'}
    </p>
<button onClick={() =>
  updateFoodAvailability(
    food.food_id,
    food.availability === 1 ? 0 : 1
  )
}>
  {food.availability === 1
    ? 'Mark Unavailable'
    : 'Mark Available'}
</button>

  </div>
))}
    <h4>➕ Add New Food Item</h4>

<form onSubmit={handleAddFood}>
  <input
    type="text"
    placeholder="Food Name"
    value={foodName}
    onChange={(e) => setFoodName(e.target.value)}
    required
  />

  <input
    type="text"
    placeholder="Description"
    value={foodDescription}
    onChange={(e) => setFoodDescription(e.target.value)}
    required
  />

  <input
    type="number"
    placeholder="Price"
    value={foodPrice}
    onChange={(e) => setFoodPrice(e.target.value)}
    required
  />

  <select
    value={foodCategory}
    onChange={(e) => setFoodCategory(e.target.value)}
  >
    <option value="1">Rice and Curry</option>
    <option value="2">Short Eats</option>
    <option value="3">Beverages</option>
    <option value="4">Desserts</option>
  </select>

  <button type="submit">
    Add Food
  </button>
</form>
    <h4>📋 Manage Customer Orders</h4>

    <button onClick={loadStaffOrders}>
      View All Orders
    </button>

    {staffOrders.map((order) => (
      <div className="food-card" key={order.order_id}>
        <h3>Order ID: {order.order_id}</h3>
        <p>Customer: {order.full_name}</p>
        <p>Total: Rs. {order.total_amount}</p>
        <p>Status: {order.order_status}</p>
<p>Payment Method: {order.payment_method}</p>
<p>Payment Status: {order.payment_status}</p>
<button
  onClick={() => updatePaymentStatus(order.order_id, 'Paid')}
>
  Mark as Paid
</button>
        {order.items.map((item, index) => (
          <p key={index}>
            {item.food_name} × {item.quantity}
          </p>
        ))}

        <button onClick={() => updateOrderStatus(order.order_id, 'preparing')}>
          Preparing
        </button>

        <button onClick={() => updateOrderStatus(order.order_id, 'ready')}>
          Ready
        </button>

        <button onClick={() => updateOrderStatus(order.order_id, 'completed')}>
          Completed
        </button>
      </div>
    ))}
  </div>
)}
{user.role === 'admin' && (
  <div className="admin-dashboard">
    <h3>🛡️ Admin Dashboard</h3>

    
<div className="admin-section">
  <h4>👥 Manage Users</h4>

  <button onClick={loadUsers}>
    View All Users
  </button>

  <div className="admin-users-grid">
    {users.map((account) => (
      <div className="food-card" key={account.user_id}>
        <h3>{account.full_name}</h3>
        <p>Email: {account.email}</p>
        <p>Phone: {account.phone}</p>
        <p>Role: {account.role}</p>
      </div>
    ))}
  </div>
</div>

<div className="admin-section">
  <h4>🍽️ Manage Food Items</h4>
    <button onClick={loadFoods}>
  View All Food Items
</button>


<div className="admin-food-categories">
  {Object.entries(
    foods.reduce((groups, food) => {
      const category = food.main_category || 'Other'

      if (!groups[category]) {
        groups[category] = []
      }

      groups[category].push(food)
      return groups
    }, {})
  ).map(([category, items]) => (
    <div className="admin-food-category" key={category}>
      <h3>{category}</h3>

      <div className="admin-food-grid">
        {items.map((food) => (
          <div className="food-card" key={food.food_id}>
            <h3>{food.food_name}</h3>
            <p>Description: {food.description}</p>
            <p>Price: Rs. {food.price}</p>
            <p>
              Availability: {food.availability === 1
                ? 'Available'
                : 'Unavailable'}
            </p>
          </div>
        ))}
      </div>
    </div>
  ))}
</div>

</div>

    <h4>📋 Manage Orders</h4>

    <button onClick={loadStaffOrders}>
  View All Orders
</button>

{staffOrders.map((order) => (
  <div className="food-card" key={order.order_id}>
    <h3>Order ID: {order.order_id}</h3>

    <p>Customer: {order.full_name}</p>

    <p>Total: Rs. {order.total_amount}</p>

    <p>Status: {order.order_status}</p>

    <h4>Ordered Items</h4>

    {order.items.map((item, index) => (
      <p key={index}>
        {item.food_name} × {item.quantity}
      </p>
    ))}
  </div>
))}

    <h4>📊 Sales Summary</h4>
    <button onClick={loadSales}>
  View Sales Summary
</button>

{sales && (
  <div className="sales-summary-grid">
    <div className="sales-box">
      <h3>📦 Total Orders</h3>
      <h2>{sales.total_orders}</h2>
    </div>

    <div className="sales-box">
      <h3>💰 Total Sales</h3>
      <h2>Rs. {sales.total_sales}</h2>
    </div>

    <div className="sales-box">
      <h3>✅ Completed Orders</h3>
      <h2>{sales.completed_orders}</h2>
    </div>

    <div className="sales-box">
      <h3>⏳ Pending Orders</h3>
      <h2>{sales.pending_orders}</h2>
    </div>
  </div>
)}
<h4>🎉 Event Requests</h4>

<button onClick={loadEventRequests}>
  View Event Requests
</button>

{eventRequests.map((request) => (
  <div className="food-card event-request-card" key={request.request_id}>
    <h3>{request.event_name}</h3>
    <p>Organizer: {request.full_name}</p>
    <p>Email: {request.email}</p>
    <p>Date: {request.event_date}</p>
    <p>Number of People: {request.number_of_people}</p>
    <p>Food Requirements: {request.food_requirements}</p>
    <p>Special Notes: {request.special_notes}</p>
    <p>Status: {request.request_status}</p>

    {request.request_status === 'pending' && (
  <div className="event-action-buttons">
    <button onClick={() =>
      updateEventRequestStatus(request.request_id, 'approved')
    }>
      Approve
    </button>

    <button onClick={() =>
      updateEventRequestStatus(request.request_id, 'rejected')
    }>
      Reject
    </button>
  </div>
)}
  </div>
))}

  </div>
)}

      {user.role === 'organizer' && (
        <h3>🎉 Event Organizer Dashboard</h3>
      )}

      {user.role === 'admin' && (
        <h3>⚙️ Admin Dashboard</h3>
      )}

      <button
        className="back-btn"
        onClick={() => {
          setUser(null)
          setPage('home')
        }}
      >
        Logout
      </button>
    </div>
  </section>
)}


      
{page === 'home' && (
  <>
    <section className="premium-hero" id="home">
      <div className="hero-inner">
        <div className="hero-content">
          <span className="hero-label">🍽️ WELCOME TO MEALMATE</span>

          <h1>
            Fresh Food.
            <span> Happy Life.</span>
          </h1>

          <p className="hero-description">
            Delicious meals from your university canteen,
            freshly prepared and ready when you are.
            Save time and enjoy every bite!
          </p>

          <div className="hero-actions">
            <button
              className="premium-order-btn"
              onClick={() =>
                document.getElementById('menu').scrollIntoView({
                  behavior: 'smooth'
                })
              }
            >
              Explore Our Menu →
            </button>

            <button
              className="premium-outline-btn"
              onClick={() => setPage('signup')}
            >
              Join MealMate
            </button>
          </div>

          <div className="hero-benefits">
            <span>✓ Freshly Prepared</span>
            <span>✓ Easy Ordering</span>
            <span>✓ Quick Pickup</span>
          </div>
        </div>

        <div className="premium-hero-image">
          <img
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900"
            alt="Fresh healthy food bowl"
          />
          <div className="hero-floating-card">
            <span>🍽️</span>
            <div>
              <strong>Fresh & Delicious</strong>
              <small>Made for your day</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="premium-menu" id="menu">
      <div className="menu-heading">
        <span>DISCOVER OUR MENU</span>
        <h2>Popular Food Items</h2>
        <p>Something delicious for every craving.</p>
      </div>

      <div className="premium-food-grid">

        <div className="premium-food-card">
          <div className="premium-food-image">
            <img
              src="https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600"
              alt="Chicken Rice"
            />
            <span className="food-badge">Popular</span>
          </div>
          <div className="premium-food-info">
            <h3>Chicken Rice</h3>
            <p>Delicious and satisfying meal.</p>
            <div className="food-bottom">
              <strong>Rs. 450.00</strong>
              <button onClick={() => setPage('login')}>Order Now →</button>
            </div>
          </div>
        </div>

        <div className="premium-food-card">
          <div className="premium-food-image">
            <img
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600"
              alt="Vegetable Rice"
            />
            <span className="food-badge">Healthy</span>
          </div>
          <div className="premium-food-info">
            <h3>Vegetable Rice</h3>
            <p>Fresh and tasty vegetable meal.</p>
            <div className="food-bottom">
              <strong>Rs. 300.00</strong>
              <button onClick={() => setPage('login')}>Order Now →</button>
            </div>
          </div>
        </div>

        <div className="premium-food-card">
          <div className="premium-food-image">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?w=600"
              alt="Fish Roll"
            />
            <span className="food-badge">Favourite</span>
          </div>
          <div className="premium-food-info">
            <h3>Fish Roll</h3>
            <p>A crispy and delicious snack.</p>
            <div className="food-bottom">
              <strong>Rs. 80.00</strong>
              <button onClick={() => setPage('login')}>Order Now →</button>
            </div>
          </div>
        </div>

        <div className="premium-food-card">
          <div className="premium-food-image">
            <img
              src="https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600"
              alt="Fresh Juice"
            />
            <span className="food-badge">Fresh</span>
          </div>
          <div className="premium-food-info">
            <h3>Fresh Juice</h3>
            <p>Refreshing drink made for you.</p>
            <div className="food-bottom">
              <strong>Rs. 150.00</strong>
              <button onClick={() => setPage('login')}>Order Now →</button>
            </div>
          </div>
        </div>

      </div>
    </section>

    <section className="meal-callout">
      <div>
        <span>YOUR CAMPUS. YOUR FOOD.</span>
        <h2>Good Food Makes Every Day Better.</h2>
        <p>Order your favourite campus meals with MealMate.</p>
      </div>
      <button onClick={() => setPage('signup')}>
        Get Started →
      </button>
    </section>

    <footer className="premium-footer" id="about">
      <div className="footer-main">
        <div className="footer-brand">
          <h2>🍽️ MealMate</h2>
          <p>
            Making university food ordering
            simple, convenient and delicious.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <a href="#home">Home</a>
          <a href="#menu">Food Menu</a>
          <a href="#about">About Us</a>
        </div>

        <div className="footer-links">
          <h3>MealMate</h3>
          <p>Fresh Food</p>
          <p>Easy Ordering</p>
          <p>Quick Pickup</p>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 MealMate. All rights reserved.
      </div>
    </footer>
  </>
)}
    </div>
  )
}

export default App
