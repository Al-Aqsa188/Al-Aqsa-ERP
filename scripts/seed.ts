import "dotenv/config";
import { connectDB } from "../lib/mongodb";
import User from "../lib/models/User";
import Branch from "../lib/models/Branch";
import Teacher from "../lib/models/Teacher";
import Student from "../lib/models/Student";
import Class from "../lib/models/Class";
import Fee from "../lib/models/Fee";
import bcrypt from "bcryptjs";

async function main() {
  console.log("🌱 Starting seed...\n");
  await connectDB();

  /* Clean existing data (dev only) */
  await Promise.all([
    User.deleteMany({}),
    Branch.deleteMany({}),
    Teacher.deleteMany({}),
    Student.deleteMany({}),
    Class.deleteMany({}),
    Fee.deleteMany({}),
  ]);
  console.log("🧹 Cleared old data\n");

  /* ============ BRANCHES ============ */
  const branchesData = [
    { code: "BR-001", name: "Main Campus", city: "Lahore", address: "Block A, Model Town", phone: "042-35123456", email: "main@alaqsa.edu.pk", principal: "Mr. Ahmed Khan", students: 1850, teachers: 68, attendance: 96, feeRecovery: 92 },
    { code: "BR-002", name: "North Campus", city: "Lahore", address: "Sector B, Johar Town", phone: "042-35123457", email: "north@alaqsa.edu.pk", principal: "Mrs. Fatima Ali", students: 1240, teachers: 45, attendance: 94, feeRecovery: 88 },
    { code: "BR-003", name: "City Campus", city: "Lahore", address: "Main Boulevard, Gulberg", phone: "042-35123458", email: "city@alaqsa.edu.pk", principal: "Mr. Usman Tariq", students: 980, teachers: 39, attendance: 91, feeRecovery: 85 },
    { code: "BR-004", name: "East Campus", city: "Lahore", address: "Defence Road", phone: "042-35123459", email: "east@alaqsa.edu.pk", principal: "Mrs. Ayesha Siddiqui", students: 745, teachers: 30, attendance: 95, feeRecovery: 90 },
    { code: "BR-005", name: "West Campus", city: "Lahore", address: "Multan Road", phone: "042-35123460", email: "west@alaqsa.edu.pk", principal: "Mr. Bilal Ahmed", students: 690, teachers: 28, attendance: 93, feeRecovery: 87 },
  ];

  const branches = await Branch.insertMany(branchesData);
  console.log(`✅ Created ${branches.length} branches`);

  /* ============ ADMIN USER ============ */
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await User.create({
    email: "admin@alaqsa.edu.pk",
    password: adminPassword,
    name: "Ahmed Khan",
    role: "SUPER_ADMIN",
  });
  console.log(`✅ Created super admin: ${admin.email}`);

  /* ============ TEACHERS ============ */
  const teachersData = [
    { empId: "TCH-001", name: "Mr. Ahmed Khan", email: "ahmed@alaqsa.edu.pk", phone: "0300-2234567", subject: "Mathematics", qualification: "M.Sc Mathematics", experience: "12 years", branchId: branches[0]._id, attendance: 98 },
    { empId: "TCH-002", name: "Mrs. Fatima Ali", email: "fatima@alaqsa.edu.pk", phone: "0300-2234568", subject: "English", qualification: "M.A English", experience: "8 years", branchId: branches[1]._id, attendance: 96 },
    { empId: "TCH-003", name: "Mr. Usman Tariq", email: "usman@alaqsa.edu.pk", phone: "0300-2234569", subject: "Physics", qualification: "M.Sc Physics", experience: "10 years", branchId: branches[2]._id, attendance: 95 },
    { empId: "TCH-004", name: "Mrs. Ayesha Siddiqui", email: "ayesha@alaqsa.edu.pk", phone: "0300-2234570", subject: "Chemistry", qualification: "M.Sc Chemistry", experience: "6 years", branchId: branches[3]._id, attendance: 94, status: "On Leave" as const },
    { empId: "TCH-005", name: "Mr. Bilal Ahmed", email: "bilal@alaqsa.edu.pk", phone: "0300-2234571", subject: "Computer Science", qualification: "MCS", experience: "5 years", branchId: branches[4]._id, attendance: 97 },
  ];

  const teachers = await Teacher.insertMany(teachersData);
  console.log(`✅ Created ${teachers.length} teachers`);

  /* ============ CLASSES ============ */
  const classesData = [
    { name: "Class 10", section: "A", branchId: branches[0]._id, teacherId: teachers[0]._id },
    { name: "Class 10", section: "B", branchId: branches[0]._id, teacherId: teachers[1]._id },
    { name: "Class 9", section: "A", branchId: branches[1]._id, teacherId: teachers[2]._id },
    { name: "Class 9", section: "B", branchId: branches[1]._id },
    { name: "Class 8", section: "A", branchId: branches[2]._id, teacherId: teachers[3]._id },
  ];

  const classes = await Class.insertMany(classesData);
  console.log(`✅ Created ${classes.length} classes`);

  /* ============ STUDENTS ============ */
  const studentsData = [
    { rollNo: "STU-001", name: "Muhammad Ali", fatherName: "Abdul Rahman", phone: "0300-1234567", guardianPhone: "0300-7654321", address: "House 12, Model Town", branchId: branches[0]._id, classId: classes[0]._id, section: "A" },
    { rollNo: "STU-002", name: "Ayesha Fatima", fatherName: "Muhammad Iqbal", phone: "0300-1234568", guardianPhone: "0300-7654322", address: "House 8, Johar Town", branchId: branches[1]._id, classId: classes[2]._id, section: "A" },
    { rollNo: "STU-003", name: "Hassan Ahmed", fatherName: "Tariq Mehmood", phone: "0300-1234569", branchId: branches[2]._id, classId: classes[4]._id, section: "A" },
    { rollNo: "STU-004", name: "Sara Khan", fatherName: "Imran Khan", phone: "0300-1234570", branchId: branches[3]._id },
    { rollNo: "STU-005", name: "Usman Tariq", fatherName: "Nadeem Akhtar", phone: "0300-1234571", branchId: branches[4]._id },
    { rollNo: "STU-006", name: "Fatima Noor", fatherName: "Asif Mehmood", phone: "0300-1234572", branchId: branches[1]._id },
    { rollNo: "STU-007", name: "Bilal Ahmed", fatherName: "Rashid Ali", phone: "0300-1234573", branchId: branches[0]._id },
    { rollNo: "STU-008", name: "Hina Raza", fatherName: "Zafar Iqbal", phone: "0300-1234574", branchId: branches[2]._id },
    { rollNo: "STU-009", name: "Kamran Ali", fatherName: "Sajid Khan", phone: "0300-1234575", branchId: branches[3]._id },
    { rollNo: "STU-010", name: "Nida Aslam", fatherName: "Farooq Siddiqui", phone: "0300-1234576", branchId: branches[4]._id },
  ];

  const students = await Student.insertMany(studentsData);
  console.log(`✅ Created ${students.length} students`);

  /* ============ FEES ============ */
  const feesData = [];
  for (let i = 0; i < 5; i++) {
    const s = students[i];
    feesData.push(
      { studentId: s._id, month: "December 2026", amount: 8500, status: "PAID" as const, method: "Online", paidAt: new Date("2026-12-05") },
      { studentId: s._id, month: "November 2026", amount: 8500, status: "PAID" as const, method: "Online", paidAt: new Date("2026-11-06") },
      { studentId: s._id, month: "October 2026", amount: 8500, status: "PAID" as const, method: "Cash", paidAt: new Date("2026-10-04") }
    );
  }
  await Fee.insertMany(feesData);
  console.log(`✅ Created ${feesData.length} fee records`);

  console.log("\n🎉 Seed complete!");
  console.log("\n📧 Login credentials:");
  console.log("   Email:    admin@alaqsa.edu.pk");
  console.log("   Password: admin123\n");

  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed error:", err);
  process.exit(1);
});