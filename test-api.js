// test-api.js
const API = "http://localhost:3000/chat";

async function testAPI() {
  console.log("🚀 Testing API...\n");

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "What is gravity? Explain in simple words.",
        level: "class8",
        history: []
      })
    });

    console.log("Status:", res.status);

    const data = await res.json();

    if (res.ok) {
      console.log("\n✅ SUCCESS");
      console.log("Reply:\n", data.reply || data);
    } else {
      console.log("\n❌ SERVER ERROR");
      console.log("Error:", data.error || data);
    }

  } catch (err) {
    console.log("\n❌ CONNECTION FAILED");
    console.log("Error:", err.message);
    console.log("\n💡 Make sure server is running with: node server.js");
  }
}

testAPI();