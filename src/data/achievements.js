// Achievements — data-driven list.
// নতুন অর্জন যোগ করতে নিচে একটা entry append করলেই হবে:
//   { id: 'slug', image: '/achievements/file.jpg',
//     title: 'শিরোনাম', caption: 'ছোট বর্ণনা', date: 'December 7, 2026',
//     source: 'YouTube / vidIQ' }
// ছবিগুলো public/achievements/ ফোল্ডারে রাখা আছে — সরাসরি সাইট থেকেই লোড হয়।

export const ACHIEVEMENTS = [
  {
    id: '11000-views',
    image: '/achievements/11000-views.jpg',
    title: '11,000 Views',
    caption: 'YouTube মাইলস্টোন — DARK WORLD চ্যানেল ১১,০০০ ভিউ পার করেছে।',
    date: 'December 7, 2026',
    source: 'YouTube • vidIQ',
  },
  {
    id: 'rapid-learning-advantage',
    image: '/achievements/rapid-learning-certificate.jpg',
    title: 'The Rapid Learning Advantage',
    caption: 'কোর্স সম্পূর্ণ করার সার্টিফিকেট — Victory With Ash।',
    date: 'September 1, 2026',
    source: 'Victory With Ash',
  },
]
