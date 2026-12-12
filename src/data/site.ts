export const site = {
  identity: 'Worawut Khumnoi',
  navigation: [
    { label: 'ผลงาน', href: '#work' },
    { label: 'ทักษะ', href: '#skills' },
    { label: 'ติดต่อ', href: '#contact' },
  ],
  labels: {
    skip: 'ข้ามไปยังเนื้อหาหลัก',
    mainNavigation: 'เมนูหลัก',
    projectTechnologies: 'เทคโนโลยีที่ใช้ใน',
    theme: 'สลับธีมสี',
    statusHeading: 'ตอนนี้',
    projectLink: 'ดูรายละเอียดโปรเจกต์',
    profiles: 'โปรไฟล์ออนไลน์',
  },
  hero: {
    eyebrow: 'FULL-STACK DEVELOPER & DEVOPS · THAILAND',
    heading: 'พัฒนาเว็บแอปและระบบภายในองค์กรที่ใช้งานง่ายและดูแลต่อได้ในระยะยาว',
    description: 'นักพัฒนา Full-stack ที่ใส่ใจตั้งแต่ประสบการณ์ใช้งานไปจนถึงโค้ดที่ทีมดูแลต่อได้ ชอบการเปลี่ยนโจทย์ซับซ้อนให้เป็นผลิตภัณฑ์ที่เรียบง่ายและใช้งานได้จริง',
    primary: 'ดูผลงาน',
    secondary: 'ติดต่อ',
  },
  status: [
    { term: 'สถานะ', description: 'กำลังเปิดรับโอกาสใหม่' },
    { term: 'ที่อยู่', description: 'ประเทศไทย · พร้อมทำงาน Remote หรือ Onsite' },
    { term: 'ภาษา', description: 'ภาษาไทย · English' },
  ],
  sections: {
    work: { heading: 'ผลงานที่เคยทำ', description: 'ตัวอย่างโปรเจกต์ที่สะท้อนวิธีคิดและสิ่งที่ผมชอบสร้าง' },
    skills: { heading: 'เครื่องมือที่ใช้สร้างงาน', description: 'เทคโนโลยีที่เลือกใช้ให้เหมาะกับโจทย์ และดูแลต่อได้ง่าย' },
    contact: { heading: 'สนใจร่วมงานหรือปรึกษาโปรเจกต์ไหม?', description: 'ถ้ากำลังมองหาคนช่วยสร้างเว็บแอป หรืออยากแลกเปลี่ยนเรื่องงาน ติดต่อมาได้เลยครับ' },
  },
  skills: [
    { id: 'frontend', label: 'ส่วนติดต่อผู้ใช้', technologies: ['React', 'TypeScript', 'Tailwind CSS', 'HTML & CSS', 'MUI X'] },
    { id: 'backend', label: 'ระบบหลังบ้าน', technologies: ['Node.js', 'Express.js', 'MariaDB', 'PostgreSQL', 'REST API'] },
    { id: 'tooling', label: 'เครื่องมือทำงาน', technologies: ['Git', 'Docker', 'Figma', 'Vite', 'Github CI&CD'] },
  ],
  contact: {
    email: 'khumnoiw.contact@gmail.com',
    profiles: [
      { label: 'GitHub', href: 'https://github.com/Mesww' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/worawut-khumnoi-3b806635b' },
    ],
  },
  footer: '© 2026 Worawut Khumnoi',
} as const
