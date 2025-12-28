const form = document.getElementById("form");
const messageTag = document.getElementById("message")
const password = document.getElementById("password")
const confirmPassword = document.getElementById("confirm-password")
const notification = document.getElementById("notification")
const submitBtn = document.getElementById("submit")

const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#])[A-Za-z\d@$!%*?&.#]{8,}$/;

form.style.display = "none"

let token, id

window.addEventListener("DOMContentLoaded", async () => {
  const params = new Proxy(new URLSearchParams(window.location.search), {
    get: (searchParams, prop) => {
      return searchParams.get(prop)
    }
  })

  token = params.token
  id = params.id

  const response = await fetch("/api/auth/verify-pass-reset-token", {
    method: "POST",
    body: JSON.stringify({ token, id }),
    headers: {
      "Content-Type": "application/json;charset=utf-8"
    }
  })

  if (!response.ok) {
    const { message } = await response.json()
    messageTag.innerText = message
    messageTag.classList.add("error")
    return
  }

  messageTag.display = "none"
  form.style.display = "block"
})

const displayNotification = (message, type) => {
  notification.style.display = "block"
  notification.innerText = message
  notification.classList.add(type)
}

const handleSubmit = async (e) => {
  e.preventDefault()

  if (!passwordRegEx.test(password.value)) {
    return displayNotification("Invalid password use alpha numeric and special characters!", "error")
  }

  if (password.value !== confirmPassword.value) {
    return displayNotification("Passwords do not match!", "error")
  }

  // submit form
  submitBtn.disabled = true
  submitBtn.innerText = "Please wait..."

  const res = await fetch("/api/auth/reset-pass", {
    method: "POST",
    body: JSON.stringify({ id, token, password: password.value }),
    headers: {
      "Content-Type": "application/json;charset=utf-8"
    }
  })

  submitBtn.disabled = false
  submitBtn.innerText = "Update Password"

  if (!res.ok) {
    const { message } = await res.json()
    return displayNotification(message, "error")
  }

  messageTag.style.display = "block"
  messageTag.innerText = "Password updated successfully!"
  form.style.display = "none"

}

form.addEventListener("submit", handleSubmit)