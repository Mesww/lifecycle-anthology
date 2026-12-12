export interface Project {
  id: string
  version: string
  name: string
  year: number
  description: string
  technologies: readonly string[]
  href?: string
}

export const projects: readonly Project[] = [
  {
    id: 'wf2b',
    version: 'v2.0',
    name: 'Flowcast',
    year: 2026,
    description: 'เว็บแอปรวมศูนย์ข้อมูลการทำงาน ทั้งใบเสนอราคา ระบบ Ticket การติดตามงาน และข้อมูลเครื่องเซิร์ฟเวอร์จาก VMware vSphere และ Tencent Cloud ไว้ในที่เดียว',
    technologies: ['Express.js', 'MariaDB', 'React', 'TypeScript', 'Tailwind CSS', 'GitHub CI/CD'],
    // href: 'https://example.com/projects/shelf',
  },
  {
    id: 'CRA_Project',
    version: 'v1.0-beta',
    name: 'UNORA',
    year: 2026,
    description: 'เว็บแอปจัดการข้อมูลและรายการขาย-เช่าคอนโดสำหรับนายหน้า',
    technologies: ['Express.js', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS'],
    // href: 'https://example.com/projects/tide',
  },
  {
    id: 'GEMS-react',
    version: 'v2.0',
    name: 'GEMS',
    year: 2025,
    description: 'เว็บแอปติดตามตำแหน่งรถโดยสารสาธารณะภายในมหาวิทยาลัย',
    technologies: ['Express.js', 'MongoDB', 'React', 'TypeScript'],
  },
  {
    id: 'FaceShutterPJ',
    version: 'v1.0-beta',
    name: 'FaceShutter',
    year: 2025,
    description: 'เว็บแอปสแกนใบหน้าเพื่อยืนยันตัวตน',
    technologies: ['FastAPI', 'MongoDB', 'React', 'TypeScript', 'SNMP'],
  },
]