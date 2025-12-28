const messageTag = document.getElementById("message")

window.addEventListener("DOMContentLoaded", async () => {
  const params = new Proxy(new URLSearchParams(window.location.search), {
    get: (searchParams, prop) => {
      return searchParams.get(prop)
    }
  })

  const token = params.token
  const id = params.id

  const response = await fetch("/api/auth/verify", {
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

  const { message } = await response.json()
  messageTag.innerText = message
})