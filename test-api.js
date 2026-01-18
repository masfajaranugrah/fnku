// Test script untuk debug register-member API
// Jalankan dengan: node test-api.js

const axios = require('axios');

// GANTI dengan token yang valid dari browser (Developer Tools -> Application -> Cookies -> accessToken)
const TOKEN = 'PASTE_TOKEN_DISINI';

// Data test
const testData = {
    firstName: "test",
    lastName: "user",
    email: "testuser123@gmail.com",
    password: "Test123@",
    roleId: "700423bb-de3d-41bd-98bc-4482683bc374",
    departmentId: "09a6f907-3d82-4f99-a35c-c1eabd3b3f58"
};

const companyId = "9e2de12a-918c-4741-952f-03a7d83e81d7";
const API_URL = `https://api.hellokpi.my.id/api/v1/auth/register-member/${companyId}`;

async function testRegister() {
    console.log("Testing API...");
    console.log("URL:", API_URL);
    console.log("Data:", JSON.stringify(testData, null, 2));

    try {
        const response = await axios.post(API_URL, testData, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${TOKEN}`
            }
        });

        console.log("\n✅ SUCCESS!");
        console.log("Response:", JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.log("\n❌ ERROR!");
        console.log("Status:", error.response?.status);
        console.log("Response:", JSON.stringify(error.response?.data, null, 2));
    }
}

testRegister();
