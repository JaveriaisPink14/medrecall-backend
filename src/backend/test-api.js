// No import needed - fetch is built-in in Node.js 18+

const BASE_URL = "http://localhost:5000";

async function testAPI() {
  console.log("🚀 Starting API Tests...\n");

  // ============================
  // 1. HEALTH CHECK
  // ============================
  console.log("1️⃣ Testing Health Check...");
  try {
    const health = await fetch(`${BASE_URL}/api/health`);
    const healthData = await health.json();
    console.log("✅ Health Check Response:", healthData);
    console.log();
  } catch (error) {
    console.error("❌ Health Check Failed:", error.message);
    console.log("💡 Make sure server is running: npm run server:dev");
    return;
  }

  // ============================
  // 2. CREATE USER
  // ============================
  console.log("2️⃣ Creating User...");
  const userData = {
    firstName: "Jaweria",
    lastName: "Shabbir",
    email: `jaweria${Date.now()}@example.com`,
    password: "SecurePass123!",
    role: "patient",
    phone: "+92-300-1234567",
    dateOfBirth: "1990-05-15",
    gender: "female",
    address: {
      street: "123 Main Street",
      city: "Rawalpindi",
      state: "Punjab",
      zipCode: "46000",
      country: "Pakistan"
    },
    emergencyContact: {
      name: "Ali Ahmed",
      relationship: "Brother",
      phone: "+92-300-9876543"
    },
    medicalHistory: {
      conditions: [
        {
          name: "Type 2 Diabetes",
          diagnosedDate: "2020-01-15",
          status: "managed"
        }
      ],
      allergies: [
        {
          name: "Penicillin",
          reaction: "Hives and swelling",
          severity: "severe"
        }
      ]
    },
    preferences: {
      language: "en",
      timezone: "Asia/Karachi",
      reminderPrefs: {
        email: true,
        sms: true,
        push: true
      }
    }
  };

  let createdUserId = null;

  try {
    const createResponse = await fetch(`${BASE_URL}/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    });
    
    const createData = await createResponse.json();
    
    if (createData.success) {
      console.log("✅ User Created Successfully!");
      console.log("📝 User ID:", createData.data._id);
      console.log("👤 Name:", createData.data.firstName, createData.data.lastName);
      console.log("📧 Email:", createData.data.email);
      createdUserId = createData.data._id;
    } else {
      console.log("❌ Create Failed:", createData.message);
    }
    console.log();
  } catch (error) {
    console.error("❌ Create User Error:", error.message);
  }

  // ============================
  // 3. GET ALL USERS
  // ============================
  console.log("3️⃣ Getting All Users...");
  try {
    const usersResponse = await fetch(`${BASE_URL}/api/users`);
    const usersData = await usersResponse.json();
    
    if (usersData.success) {
      console.log(`✅ Found ${usersData.count} users`);
      if (usersData.data.length > 0) {
        console.log("📋 Users List:");
        usersData.data.forEach((user, index) => {
          console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
        });
      }
    } else {
      console.log("❌ Get Users Failed:", usersData.message);
    }
    console.log();
  } catch (error) {
    console.error("❌ Get Users Error:", error.message);
  }

  // ============================
  // 4. GET USER BY ID
  // ============================
  if (createdUserId) {
    console.log("4️⃣ Getting User by ID...");
    try {
      const userResponse = await fetch(`${BASE_URL}/api/users/${createdUserId}`);
      const userData = await userResponse.json();
      
      if (userData.success) {
        console.log("✅ User Found:");
        console.log("   ID:", userData.data._id);
        console.log("   Name:", userData.data.firstName, userData.data.lastName);
        console.log("   Email:", userData.data.email);
        console.log("   Role:", userData.data.role);
        console.log("   Phone:", userData.data.phone);
        console.log("   City:", userData.data.address?.city || "N/A");
      } else {
        console.log("❌ User Not Found:", userData.message);
      }
      console.log();
    } catch (error) {
      console.error("❌ Get User Error:", error.message);
    }
  }

  // ============================
  // 5. TEST ECHO
  // ============================
  console.log("5️⃣ Testing Echo...");
  try {
    const echoData = {
      name: "Jaweria",
      city: "Rawalpindi",
      age: 23,
      profession: "Developer"
    };
    
    const echoResponse = await fetch(`${BASE_URL}/api/echo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(echoData)
    });
    
    const echoResult = await echoResponse.json();
    
    if (echoResult.saved) {
      console.log("✅ Echo Success!");
      console.log("   Received:", echoResult.received);
      console.log("   Saved ID:", echoResult.savedId);
      console.log("   Database:", echoResult.mongo?.db);
      console.log("   Collection:", echoResult.mongo?.collection);
    } else {
      console.log("❌ Echo Failed:", echoResult.error);
    }
    console.log();
  } catch (error) {
    console.error("❌ Echo Error:", error.message);
  }

  // ============================
  // 6. GET REQUEST LOGS
  // ============================
  console.log("6️⃣ Getting Request Logs...");
  try {
    const logsResponse = await fetch(`${BASE_URL}/api/logs`);
    const logsData = await logsResponse.json();
    
    if (logsData.success) {
      console.log(`✅ Found ${logsData.count} logs`);
      if (logsData.data.length > 0) {
        console.log("📋 Recent Logs:");
        logsData.data.slice(0, 3).forEach((log, index) => {
          console.log(`   ${index + 1}. ${log.method} ${log.path} - ${new Date(log.createdAt).toLocaleString()}`);
        });
      }
    } else {
      console.log("❌ Get Logs Failed:", logsData.message);
    }
    console.log();
  } catch (error) {
    console.error("❌ Get Logs Error:", error.message);
  }

  // ============================
  // 7. DELETE USER
  // ============================
  if (createdUserId) {
    console.log("7️⃣ Deleting User (Soft Delete)...");
    try {
      const deleteResponse = await fetch(`${BASE_URL}/api/users/${createdUserId}`, {
        method: "DELETE"
      });
      
      const deleteResult = await deleteResponse.json();
      
      if (deleteResult.success) {
        console.log("✅ User Deleted Successfully!");
        console.log("   Message:", deleteResult.message);
      } else {
        console.log("❌ Delete Failed:", deleteResult.message);
      }
      console.log();
    } catch (error) {
      console.error("❌ Delete User Error:", error.message);
    }
  }

  // ============================
  // 8. TEST INSERT
  // ============================
  console.log("8️⃣ Testing Insert Route...");
  try {
    const insertResponse = await fetch(`${BASE_URL}/api/test/insert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    
    const insertData = await insertResponse.json();
    
    if (insertData.success) {
      console.log("✅ Test Insert Success!");
      console.log("   Message:", insertData.message);
      console.log("   User ID:", insertData.data?._id);
    } else {
      console.log("❌ Insert Failed:", insertData.message);
    }
    console.log();
  } catch (error) {
    console.error("❌ Insert Error:", error.message);
  }

  // ============================
  // COMPLETE
  // ============================
  console.log("🎉 All tests completed!");
  console.log(`\n📊 Summary:`);
  console.log(`   - Server: ${BASE_URL}`);
  console.log(`   - Database: medrecall`);
  console.log(`   - Check MongoDB Compass to verify data`);
}

// ============================
// RUN THE TESTS
// ============================
testAPI().catch((error) => {
  console.error("❌ Test script error:", error);
});

console.log("\n💡 Tips:");
console.log("1. Make sure server is running: npm run server:dev");
console.log("2. Check MongoDB Compass for data");
console.log("3. All data is test data and can be deleted\n");