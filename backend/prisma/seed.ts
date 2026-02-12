import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create sample locations
  const location1 = await prisma.location.create({
    data: {
      name: 'Municipal Water Pump - North District',
      latitude: 40.7128,
      longitude: -74.006,
      address: '123 Main St, New York, NY 10001',
      type: 'water_pump',
      imageUrl: 'https://via.placeholder.com/300?text=Water+Pump',
    },
  });

  const location2 = await prisma.location.create({
    data: {
      name: 'Community Health Center',
      latitude: 40.7489,
      longitude: -73.9680,
      address: '456 Park Ave, New York, NY 10022',
      type: 'healthcare',
      imageUrl: 'https://via.placeholder.com/300?text=Health+Center',
    },
  });

  const location3 = await prisma.location.create({
    data: {
      name: 'Public School District 5',
      latitude: 40.7614,
      longitude: -73.9776,
      address: '789 Education Blvd, New York, NY 10035',
      type: 'school',
      imageUrl: 'https://via.placeholder.com/300?text=School',
    },
  });

  // Create claims
  const claim1 = await prisma.claim.create({
    data: {
      title: 'Water pump non-functional',
      description: 'The water pump has been broken for 3 weeks, no water supply.',
      status: 'broken',
      severity: 5,
      locationId: location1.id,
      userId: 'user_001',
    },
  });

  const claim2 = await prisma.claim.create({
    data: {
      title: 'Medicines out of stock',
      description: 'Essential medicines are not available at the healthcare center.',
      status: 'active',
      severity: 4,
      locationId: location2.id,
      userId: 'user_002',
    },
  });

  const claim3 = await prisma.claim.create({
    data: {
      title: 'School lacks basic furniture',
      description: 'Classes have no proper desks or chairs for students.',
      status: 'active',
      severity: 3,
      locationId: location3.id,
    },
  });

  // Create signals
  for (let i = 0; i < 5; i++) {
    await prisma.signal.create({
      data: {
        deviceType: i % 2 === 0 ? 'android_expo' : 'keypad_sms',
        signalType: i % 3 === 0 ? 'vibration' : i % 3 === 1 ? 'location' : 'sms',
        payload: {
          vibration: Math.random() * 3,
          wifi: 'PublicNet',
          signal_strength: Math.random() * 100,
        },
        confidence: 0.7 + Math.random() * 0.3,
        locationId: location1.id,
        claimId: claim1.id,
        latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
        longitude: -74.006 + (Math.random() - 0.5) * 0.01,
      },
    });
  }

  for (let i = 0; i < 3; i++) {
    await prisma.signal.create({
      data: {
        deviceType: 'android_expo',
        signalType: 'location',
        payload: { location_accuracy: 10 + Math.random() * 20 },
        confidence: 0.8 + Math.random() * 0.2,
        locationId: location2.id,
        claimId: claim2.id,
        latitude: 40.7489 + (Math.random() - 0.5) * 0.01,
        longitude: -73.968 + (Math.random() - 0.5) * 0.01,
      },
    });
  }

  // Create audit logs
  await prisma.audit.create({
    data: {
      confidence: 82.5,
      reasoning: 'Multiple independent reports confirm water pump failure',
      aiAnalysis: JSON.stringify({
        confidence: 82.5,
        reasoning: 'Multiple independent reports confirm water pump failure',
        recommendation: 'Urgent repair needed',
      }),
      locationId: location1.id,
      claimId: claim1.id,
    },
  });

  // Create SMS logs
  await prisma.smsLog.create({
    data: {
      sender: '+1234567890',
      message: 'WATER PUMP BROKEN AT NORTH DISTRICT',
      parsed: { type: 'water_pump', status: 'broken' },
      processed: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log({
    locations: [location1.id, location2.id, location3.id],
    claims: [claim1.id, claim2.id, claim3.id],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Seed error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
