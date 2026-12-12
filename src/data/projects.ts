export interface Project {
  id: string
  slug: string
  version: string
  name: string
  year: number
  description: string
  category: string
  problem: string
  solution: string
  value: string
  technologies: readonly string[]
  screenshots: readonly Screenshot[]
  href?: string
}

export interface Screenshot {
  src: string
  alt: string
  caption?: string
}

export const projects: readonly Project[] = [
  {
    id: 'wf2b',
    slug: 'flowcast',
    version: 'v2.0',
    name: 'Flowcast',
    year: 2026,
    description: 'เว็บแอปรวมศูนย์ข้อมูลการทำงาน ทั้งใบเสนอราคา ระบบ Ticket การติดตามงาน และข้อมูลเครื่องเซิร์ฟเวอร์จาก VMware vSphere และ Tencent Cloud ไว้ในที่เดียว',
    category: 'Enterprise Information & Operations Hub',
    problem: 'พนักงานค้นหาข้อมูล Virtual Machine (VM) หรือ Cloud Instance ที่จำเป็นต่อการทำงานได้ไม่สะดวก อีกทั้งมักไม่ได้เปิด Ticket เมื่อเริ่มงานหรือปิด Ticket เมื่อทำงานเสร็จ ทำให้เข้าถึงข้อมูลและติดตามงานได้ไม่เต็มประสิทธิภาพ',
    solution: 'พัฒนาเว็บแอปพลิเคชันที่รวบรวมข้อมูล Infrastructure ระบบ Ticket และเครื่องมือที่เกี่ยวข้องกับการทำงานภายในองค์กรไว้ในศูนย์กลางเดียว',
    value: 'คาดว่าจะช่วยให้ค้นหาข้อมูล VM และ Instance ได้สะดวกขึ้น สนับสนุนการเปิดและปิด Ticket อย่างเป็นระบบ ติดตามสถานะงานได้ง่ายขึ้น และลดความกระจัดกระจายของข้อมูลกับเครื่องมือ',
    technologies: ['Express.js', 'MariaDB', 'React', 'TypeScript', 'Tailwind CSS', 'GitHub CI/CD'],
    screenshots: [],
    // href: 'https://example.com/projects/shelf',
  },
  {
    id: 'CRA_Project',
    slug: 'unora',
    version: 'v1.0-beta',
    name: 'UNORA',
    year: 2026,
    description: 'เว็บแอปจัดการข้อมูลและรายการขาย-เช่าคอนโดสำหรับนายหน้า',
    category: 'Real Estate Management & Marketing Platform',
    problem: 'นายหน้าอสังหาริมทรัพย์จัดการข้อมูลคอนโดที่ดูแลได้ไม่เต็มประสิทธิภาพ และต้องการทำการตลาดควบคู่กันโดยไม่ต้องแยกใช้หลายระบบ',
    solution: 'พัฒนาเว็บแอปพลิเคชันสำหรับจัดการข้อมูลคอนโด รายการขาย–เช่า และการทำการตลาดภายในแพลตฟอร์มเดียว',
    value: 'คาดว่าจะช่วยจัดการข้อมูลคอนโดอย่างเป็นระบบ ลดความซ้ำซ้อน เชื่อมโยงรายการขาย–เช่ากับการตลาด และสนับสนุนกระบวนการทำงานของนายหน้า',
    technologies: ['Express.js', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS'],
    screenshots: [],
    // href: 'https://example.com/projects/tide',
  },
  {
    id: 'GEMS-react',
    slug: 'gems',
    version: 'v2.0',
    name: 'GEMS',
    year: 2025,
    description: 'เว็บแอปติดตามตำแหน่งรถโดยสารสาธารณะภายในมหาวิทยาลัย',
    category: 'Campus Transit Tracking System',
    problem: 'ผู้ใช้รถโดยสารสาธารณะภายในมหาวิทยาลัยไม่ทราบตำแหน่งรถหรือเวลาที่รถจะมาถึง จึงต้องรอโดยไม่รู้สถานะที่ชัดเจน',
    solution: 'พัฒนาเว็บแอปพลิเคชันสำหรับติดตามตำแหน่งรถโดยสารภายในมหาวิทยาลัยผ่านแผนที่ เพื่อให้ผู้ใช้ตรวจสอบตำแหน่งรถและวางแผนการเดินทางได้สะดวกขึ้น',
    value: 'คาดว่าจะช่วยลดความไม่แน่นอนระหว่างรอรถ สนับสนุนการวางแผนการเดินทาง และเพิ่มความสะดวกในการใช้บริการรถโดยสารภายในมหาวิทยาลัย',
    technologies: ['Express.js', 'MongoDB', 'React', 'TypeScript'],
    screenshots: [],
  },
  {
    id: 'FaceShutterPJ',
    slug: 'faceshutter',
    version: 'v1.0-beta',
    name: 'FaceShutter',
    year: 2025,
    description: 'เว็บแอปสแกนใบหน้าเพื่อยืนยันตัวตน',
    category: 'Location-based Facial Recognition System',
    problem: 'พนักงานภายในมหาวิทยาลัยต้องเดินทางไปยังจุดสแกนใบหน้าที่กำหนดไว้เท่านั้น ทำให้มีข้อจำกัดด้านสถานที่และไม่สะดวกต่อการปฏิบัติงาน',
    solution: 'พัฒนาเว็บแอปพลิเคชันให้พนักงานสแกนใบหน้าเพื่อยืนยันตัวตนได้จากบริเวณต่าง ๆ ภายในอาคารที่ประจำอยู่ โดยไม่ต้องเดินทางไปยังจุดสแกนเฉพาะ',
    value: 'คาดว่าจะช่วยลดข้อจำกัดด้านสถานที่ เพิ่มความยืดหยุ่นในการยืนยันตัวตน ลดการเดินทางไปยังจุดสแกนเฉพาะ และเพิ่มความสะดวกในการปฏิบัติงาน',
    technologies: ['FastAPI', 'MongoDB', 'React', 'TypeScript', 'SNMP'],
    screenshots: [],
  },
]
