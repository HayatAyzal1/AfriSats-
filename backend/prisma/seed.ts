import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('demo123456', 12);

  const seller = await prisma.user.upsert({
    where: { email: 'seller@afrisats.com' },
    update: {},
    create: {
      name: 'Amara Okafor',
      email: 'seller@afrisats.com',
      password,
      country: 'Nigeria',
      walletAlias: 'amara@getalby.com',
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@afrisats.com' },
    update: {},
    create: {
      name: 'Kwame Mensah',
      email: 'buyer@afrisats.com',
      password,
      country: 'Ghana',
      walletAlias: 'kwame@phoenix',
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'ui-kits' },
      update: {},
      create: { name: 'UI Kits', slug: 'ui-kits', description: 'User interface design kits and components' },
    }),
    prisma.category.upsert({
      where: { slug: 'icons' },
      update: {},
      create: { name: 'Icons & Graphics', slug: 'icons', description: 'Icon packs, illustrations, and graphics' },
    }),
    prisma.category.upsert({
      where: { slug: 'templates' },
      update: {},
      create: { name: 'Templates', slug: 'templates', description: 'Website and document templates' },
    }),
    prisma.category.upsert({
      where: { slug: 'code' },
      update: {},
      create: { name: 'Code & Scripts', slug: 'code', description: 'Code snippets, plugins, and scripts' },
    }),
    prisma.category.upsert({
      where: { slug: 'music' },
      update: {},
      create: { name: 'Music & Audio', slug: 'music', description: 'Music packs, beats, and audio samples' },
    }),
    prisma.category.upsert({
      where: { slug: 'services' },
      update: {},
      create: { name: 'Freelance Services', slug: 'services', description: 'Micro freelance services and consulting' },
    }),
  ]);

  const products = [
    { title: 'Yoruba Heritage UI Kit', description: 'A premium UI kit inspired by Yoruba textile patterns and colors. Includes 120+ components, 6 color schemes, and full Figma file.', priceSats: 25000, cat: 'ui-kits' },
    { title: 'Afro-Minimal Icon Pack', description: '600+ minimalist line icons celebrating African culture. Includes Adinkra symbols, tribal patterns, and modern afro-centric designs.', priceSats: 8000, cat: 'icons' },
    { title: 'Safari Landing Page Template', description: 'Responsive HTML/CSS landing page template for safari and travel businesses. Built with TailwindCSS, dark mode included.', priceSats: 15000, cat: 'templates' },
    { title: 'React Component Library: AfriUI', description: 'A lightweight React component library with African-inspired design tokens. 40+ accessible components with Storybook docs.', priceSats: 35000, cat: 'code' },
    { title: 'Afrobeat Drum Loop Pack Vol.1', description: '20 professional Afrobeat drum loops recorded in Lagos. WAV format, 120 BPM, royalty-free.', priceSats: 5000, cat: 'music' },
    { title: 'Kente Dashboard Template', description: 'A colorful admin dashboard template inspired by Kente weaving patterns. React + TailwindCSS, 10+ page layouts.', priceSats: 20000, cat: 'templates' },
    { title: 'Custom Logo Design', description: 'I will design a professional logo for your brand. Includes 3 concepts, 2 revisions, and all source files. Delivery within 48 hours.', priceSats: 30000, cat: 'services' },
    { title: 'Ndebele Pattern Illustration Set', description: '50 vector illustrations inspired by Ndebele house painting traditions. SVG + PNG, scalable, perfect for web and print.', priceSats: 12000, cat: 'icons' },
    { title: 'Vue 3 E-Commerce Starter', description: 'A production-ready Vue 3 e-commerce starter kit. Pinia store, Stripe integration, admin panel, and PWA support.', priceSats: 45000, cat: 'code' },
    { title: 'Amapiano Melody Pack', description: '15 original Amapiano melody loops and chord progressions. MIDI + WAV, 112 BPM, royalty-free.', priceSats: 7000, cat: 'music' },
    { title: 'Translation Service (EN/FR/AR)', description: 'Professional translation between English, French, and Arabic. Specialized in business and tech content. Up to 2000 words.', priceSats: 20000, cat: 'services' },
    { title: 'Bogolan Canvas Resume Template', description: 'A unique resume template inspired by Bogolan (mud cloth) patterns. ATS-friendly PDF + Figma source file.', priceSats: 5000, cat: 'templates' },
  ];

  for (const p of products) {
    const category = categories.find((c) => c.slug === p.cat)!;
    await prisma.product.create({
      data: {
        title: p.title,
        description: p.description,
        priceSats: p.priceSats,
        assetUrl: `/assets/products/${p.title.toLowerCase().replace(/\s+/g, '-')}.zip`,
        thumbnail: `/thumbnails/${p.title.toLowerCase().replace(/\s+/g, '-')}.jpg`,
        sellerId: seller.id,
        categoryId: category.id,
        status: 'published',
      },
    });
  }

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
