import "dotenv/config";
import { connectDB } from "../lib/mongodb";
import User from "../lib/models/User";
import Branch from "../lib/models/Branch";
import Teacher from "../lib/models/Teacher";
import Student from "../lib/models/Student";
import Class from "../lib/models/Class";
import Fee from "../lib/models/Fee";

async function main() {
  await connectDB();

  const [users, branches, teachers, students, classes, fees] = await Promise.all([
    User.countDocuments(),
    Branch.countDocuments(),
    Teacher.countDocuments(),
    Student.countDocuments(),
    Class.countDocuments(),
    Fee.countDocuments(),
  ]);

  console.log("\n📊 Database Counts:\n");
  console.log(`   users     : ${users}     ${users === 1 ? "✅" : "⚠️"}`);
  console.log(`   branches  : ${branches}     ${branches === 5 ? "✅" : "⚠️"}`);
  console.log(`   teachers  : ${teachers}     ${teachers === 5 ? "✅" : "❌ MISSING"}`);
  console.log(`   classes   : ${classes}     ${classes === 5 ? "✅" : "❌ MISSING"}`);
  console.log(`   students  : ${students}    ${students === 10 ? "✅" : "❌ MISSING"}`);
  console.log(`   fees      : ${fees}    ${fees === 15 ? "✅" : "⚠️"}`);
  console.log("");

  process.exit(0);
}

main().catch((e) => {
  console.error("❌ Check error:", e);
  process.exit(1);
});