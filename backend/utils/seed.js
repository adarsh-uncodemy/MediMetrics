/**
 * Seed script for MediMetrics
 * Run: npm run seed  (from backend folder)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const Bed = require('../models/Bed');
const Patient = require('../models/Patient');

const departmentsData = [
  { name: 'Cardiology', code: 'CARD', head: 'Dr. Ananya Sharma', totalBeds: 25 },
  { name: 'Neurology', code: 'NEURO', head: 'Dr. Rajesh Mehta', totalBeds: 20 },
  { name: 'Orthopedics', code: 'ORTHO', head: 'Dr. Priya Nair', totalBeds: 30 },
  { name: 'Pediatrics', code: 'PED', head: 'Dr. Vikram Singh', totalBeds: 35 },
  { name: 'General Medicine', code: 'GM', head: 'Dr. Sneha Patel', totalBeds: 40 },
  { name: 'Emergency', code: 'ER', head: 'Dr. Arjun Reddy', totalBeds: 15 },
  { name: 'ICU', code: 'ICU', head: 'Dr. Kavita Joshi', totalBeds: 12 },
];

const specializations = {
  Cardiology: ['Cardiologist', 'Interventional Cardiologist'],
  Neurology: ['Neurologist', 'Neurosurgeon'],
  Orthopedics: ['Orthopedic Surgeon', 'Sports Medicine'],
  Pediatrics: ['Pediatrician', 'Neonatologist'],
  'General Medicine': ['General Physician', 'Internist'],
  Emergency: ['Emergency Physician', 'Trauma Specialist'],
  ICU: ['Intensivist', 'Critical Care Specialist'],
};

const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
  'Krishna', 'Ishaan', 'Ananya', 'Aadhya', 'Pari', 'Anika', 'Navya', 'Diya',
  'Myra', 'Sara', 'Ira', 'Kiara', 'Rohan', 'Kabir', 'Shaurya', 'Atharv',
];
const lastNames = [
  'Sharma', 'Verma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Reddy', 'Nair',
  'Joshi', 'Mehta', 'Iyer', 'Chopra', 'Malhotra', 'Bansal', 'Kapoor',
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(daysBack) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  d.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
  return d;
}

async function seed() {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Doctor.deleteMany({}),
    Bed.deleteMany({}),
    Patient.deleteMany({}),
  ]);

  // Admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@medimetrics.com',
    password: 'admin123',
    role: 'admin',
  });
  console.log('Admin created:', admin.email);

  // Departments
  const departments = await Department.insertMany(departmentsData);
  console.log(`${departments.length} departments created`);

  // Doctors
  const doctors = [];
  for (const dept of departments) {
    const specs = specializations[dept.name] || ['Specialist'];
    const count = 3 + Math.floor(Math.random() * 3); // 3-5 doctors per dept
    for (let i = 0; i < count; i++) {
      doctors.push({
        name: `Dr. ${randomItem(firstNames)} ${randomItem(lastNames)}`,
        specialization: randomItem(specs),
        department: dept._id,
        email: `doctor${doctors.length + 1}@medimetrics.com`,
        phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
        experienceYears: 3 + Math.floor(Math.random() * 20),
        isAvailable: Math.random() > 0.25, // ~75% available
        maxPatientsPerDay: 15 + Math.floor(Math.random() * 15),
      });
    }
  }
  const createdDoctors = await Doctor.insertMany(doctors);
  console.log(`${createdDoctors.length} doctors created`);

  // Beds
  const beds = [];
  const bedTypes = ['general', 'icu', 'private', 'semi-private'];
  for (const dept of departments) {
    const bedCount = dept.totalBeds;
    for (let i = 1; i <= bedCount; i++) {
      let type = 'general';
      if (dept.code === 'ICU') type = 'icu';
      else if (i % 7 === 0) type = 'private';
      else if (i % 5 === 0) type = 'semi-private';

      beds.push({
        bedNumber: `${dept.code}-${String(i).padStart(3, '0')}`,
        department: dept._id,
        ward: `${dept.name} Ward ${Math.ceil(i / 10)}`,
        status: 'available',
        type,
      });
    }
  }
  const createdBeds = await Bed.insertMany(beds);
  console.log(`${createdBeds.length} beds created`);

  // Patients (admissions over last 45 days)
  const patients = [];
  const statuses = ['admitted', 'discharged', 'under-treatment', 'critical'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  // Create ~120 patients
  for (let i = 0; i < 120; i++) {
    const dept = randomItem(departments);
    const deptDoctors = createdDoctors.filter(
      (d) => d.department.toString() === dept._id.toString()
    );
    const doctor = randomItem(deptDoctors);
    const deptBeds = createdBeds.filter(
      (b) => b.department.toString() === dept._id.toString()
    );

    const admissionDate = randomDate(45);
    let status = randomItem(statuses);
    // More recent admissions more likely to still be admitted
    const daysAgo = (Date.now() - admissionDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysAgo < 5) status = randomItem(['admitted', 'under-treatment', 'critical']);
    else if (daysAgo > 20) status = 'discharged';

    let bed = null;
    if (status === 'admitted' || status === 'under-treatment' || status === 'critical') {
      // Find an available bed in this department
      const available = deptBeds.filter((b) => b.status === 'available');
      if (available.length > 0) {
        bed = available[Math.floor(Math.random() * available.length)];
        bed.status = 'occupied'; // mark in memory; will update later
      }
    }

    patients.push({
      name: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
      age: 1 + Math.floor(Math.random() * 85),
      gender: randomItem(['male', 'female', 'other']),
      contact: `97${Math.floor(10000000 + Math.random() * 90000000)}`,
      bloodGroup: randomItem(bloodGroups),
      admissionDate,
      dischargeDate: status === 'discharged' ? randomDate(daysAgo) : null,
      status,
      department: dept._id,
      doctor: doctor?._id,
      bed: bed?._id,
      diagnosis: randomItem([
        'Hypertension',
        'Type 2 Diabetes',
        'Fracture - Tibia',
        'Pneumonia',
        'Migraine',
        'Acute Appendicitis',
        'Coronary Artery Disease',
        'Asthma',
        'Urinary Tract Infection',
        'Viral Fever',
        'Osteoarthritis',
        'Anemia',
      ]),
    });
  }

  // Update beds that are occupied
  const occupiedBedIds = patients
    .filter((p) => p.bed)
    .map((p) => p.bed);
  await Bed.updateMany(
    { _id: { $in: occupiedBedIds } },
    { status: 'occupied' }
  );

  await Patient.insertMany(patients);
  console.log(`${patients.length} patients created`);

  console.log('\n✅ Seed completed successfully!');
  console.log('Login credentials:');
  console.log('  Email: admin@medimetrics.com');
  console.log('  Password: admin123');

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
