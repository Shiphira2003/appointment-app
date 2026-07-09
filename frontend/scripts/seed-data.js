const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Find all users
  const users = await p.user.findMany();
  if (users.length === 0) {
    console.log("⚠️ No users found in the database. Please register a user first!");
    return;
  }

  for (const user of users) {
    console.log(`\n--------------------------------------------`);
    console.log(`Seeding data for user: ${user.fullname} (ID: ${user.id})`);

    // Clean existing domains for this user to avoid clutter
    const existingDomains = await p.domain.findMany({ where: { userId: user.id } });
    for (const d of existingDomains) {
      await p.domain.delete({ where: { id: d.id } });
    }
    console.log("🧹 Cleared existing domains and related appointments/settings.");

    // --- Domain 1: Elite Consulting ---
    const domain1 = await p.domain.create({
      data: {
        name: "Elite Consulting",
        icon: "default-icon",
        userId: user.id,
      },
    });

    await p.businessSettings.create({
      data: {
        domainId: domain1.id,
        timezone: "Africa/Nairobi",
        slotIntervalMins: 30,
        bookingBufferMins: 10,
        cancellationWindowHrs: 12,
        reminderLeadMinutes: 1440,
      },
    });

    const s1 = await p.service.create({
      data: { domainId: domain1.id, name: "Strategy Session", durationMins: 60, price: 150 },
    });
    const s2 = await p.service.create({
      data: { domainId: domain1.id, name: "Technical Audit", durationMins: 90, price: 300 },
    });
    const s3 = await p.service.create({
      data: { domainId: domain1.id, name: "Discovery Call", durationMins: 30, price: 50 },
    });

    const staff1 = await p.staffMember.create({
      data: { domainId: domain1.id, name: "Sarah Chen", role: "Principal Architect", email: "sarah@eliteconsulting.co" },
    });
    const staff2 = await p.staffMember.create({
      data: { domainId: domain1.id, name: "David Vance", role: "Business strategist", email: "david@eliteconsulting.co" },
    });

    // Create staff availability (Mon-Fri, 9 AM to 5 PM)
    for (const staff of [staff1, staff2]) {
      for (let day = 1; day <= 5; day++) {
        await p.staffAvailability.create({
          data: { staffId: staff.id, dayOfWeek: day, startTime: "09:00", endTime: "17:00", available: true },
        });
      }
    }

    // Customers
    const c1 = await p.customer.create({ data: { domainId: domain1.id, email: "john.doe@gmail.com" } });
    const c2 = await p.customer.create({ data: { domainId: domain1.id, email: "alice.wonder@yahoo.com" } });
    const c3 = await p.customer.create({ data: { domainId: domain1.id, email: "robert.plant@gmail.com" } });

    // Appointments (mixture of past and future)
    const now = new Date();
    
    // Past completed appointment
    const pastDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
    pastDate.setHours(10, 0, 0, 0);
    const appt1 = await p.appointment.create({
      data: {
        domainId: domain1.id,
        customerId: c1.id,
        serviceId: s1.id,
        staffId: staff1.id,
        scheduledAt: pastDate,
        durationMins: s1.durationMins,
        status: "COMPLETED",
        source: "WEB",
        notes: "Discussed system modernization strategy.",
        completedAt: new Date(pastDate.getTime() + 60 * 60 * 1000),
      },
    });

    // Future scheduled appointment
    const futureDate = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000); // tomorrow
    futureDate.setHours(14, 0, 0, 0);
    const appt2 = await p.appointment.create({
      data: {
        domainId: domain1.id,
        customerId: c2.id,
        serviceId: s2.id,
        staffId: staff2.id,
        scheduledAt: futureDate,
        durationMins: s2.durationMins,
        status: "SCHEDULED",
        source: "WEB",
        notes: "Detailed database and Drizzle migration audit.",
      },
    });

    // Future pending reminder appointment
    const reminderDate = new Date(now.getTime() + 18 * 60 * 60 * 1000); // 18 hours from now
    const appt3 = await p.appointment.create({
      data: {
        domainId: domain1.id,
        customerId: c3.id,
        serviceId: s3.id,
        staffId: staff1.id,
        scheduledAt: reminderDate,
        durationMins: s3.durationMins,
        status: "SCHEDULED",
        source: "WEB",
        notes: "Quick check-in call.",
      },
    });

    // Create Bookings record to populate the portal tables
    await p.bookings.create({
      data: {
        customerId: c1.id,
        domainId: domain1.id,
        date: pastDate,
        slot: "10:00am",
        email: c1.email,
      },
    });
    await p.bookings.create({
      data: {
        customerId: c2.id,
        domainId: domain1.id,
        date: futureDate,
        slot: "2:00pm",
        email: c2.email,
      },
    });

    console.log(`✅ Seeded "Elite Consulting" domain with services, staff, customers, and appointments.`);


    // --- Domain 2: Sleek Cuts Salon ---
    const domain2 = await p.domain.create({
      data: {
        name: "Sleek Cuts Salon",
        icon: "default-icon",
        userId: user.id,
      },
    });

    await p.businessSettings.create({
      data: {
        domainId: domain2.id,
        timezone: "Africa/Nairobi",
        slotIntervalMins: 30,
        bookingBufferMins: 5,
        cancellationWindowHrs: 6,
        reminderLeadMinutes: 720,
      },
    });

    const s4 = await p.service.create({
      data: { domainId: domain2.id, name: "Classic Haircut", durationMins: 30, price: 40 },
    });
    const s5 = await p.service.create({
      data: { domainId: domain2.id, name: "Styling & Blowout", durationMins: 45, price: 65 },
    });

    const staff3 = await p.staffMember.create({
      data: { domainId: domain2.id, name: "Marcus Miller", role: "Master Stylist", email: "marcus@sleekcuts.com" },
    });

    for (let day = 1; day <= 6; day++) { // Mon-Sat
      await p.staffAvailability.create({
        data: { staffId: staff3.id, dayOfWeek: day, startTime: "10:00", endTime: "19:00", available: true },
      });
    }

    const c4 = await p.customer.create({ data: { domainId: domain2.id, email: "emily.rose@live.com" } });
    const c5 = await p.customer.create({ data: { domainId: domain2.id, email: "kevin.hart@gmail.com" } });

    // Past completed appointment
    const salonPastDate = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000); // 1 day ago
    salonPastDate.setHours(11, 30, 0, 0);
    await p.appointment.create({
      data: {
        domainId: domain2.id,
        customerId: c4.id,
        serviceId: s4.id,
        staffId: staff3.id,
        scheduledAt: salonPastDate,
        durationMins: s4.durationMins,
        status: "COMPLETED",
        source: "WIDGET",
        notes: "Prefers scissor cuts.",
        completedAt: new Date(salonPastDate.getTime() + 30 * 60 * 1000),
      },
    });

    // Cancelled appointment
    const salonCancelledDate = new Date(now.getTime() - 4 * 60 * 60 * 1000); // 4 hours ago
    await p.appointment.create({
      data: {
        domainId: domain2.id,
        customerId: c5.id,
        serviceId: s5.id,
        staffId: staff3.id,
        scheduledAt: salonCancelledDate,
        durationMins: s5.durationMins,
        status: "CANCELLED",
        source: "WEB",
        notes: "Cancelled due to meeting overlap.",
        cancellationReason: "Schedule conflict",
        cancelledAt: now,
      },
    });

    await p.bookings.create({
      data: {
        customerId: c4.id,
        domainId: domain2.id,
        date: salonPastDate,
        slot: "11:30am",
        email: c4.email,
      },
    });

    console.log(`✅ Seeded "Sleek Cuts Salon" domain with services, staff, customers, and appointments.`);
  }

  console.log("\n🌱 Seeding successfully completed!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await p.$disconnect();
  });
