import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Factory,
  Github,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";

const features = [
  { icon: ClipboardCheck, title: "จัดการและติดตามงาน", description: "สร้าง มอบหมาย ติดตามสถานะ และตรวจสอบงานตั้งแต่เริ่มต้นจนปิดงาน" },
  { icon: Wrench, title: "บำรุงรักษาและอุปกรณ์", description: "บันทึกทรัพย์สิน วางแผน PM ประวัติซ่อม และข้อมูลอะไหล่ที่เกี่ยวข้อง" },
  { icon: Factory, title: "บริหารโครงการ", description: "รวมแผนงาน ค่าใช้จ่าย ความคืบหน้า และบทสรุปโครงการในหน้าจอเดียว" },
  { icon: Users, title: "ทีมงานและตารางกะ", description: "กำหนดผู้รับผิดชอบ จัดตารางกะ และส่งมอบงานพร้อมหลักฐานก่อน–หลัง" },
  { icon: BarChart3, title: "รายงานเพื่อการตัดสินใจ", description: "แสดงภาพรวมการดำเนินงานและส่งออกข้อมูล CSV เพื่อนำไปวิเคราะห์ต่อ" },
  { icon: ShieldCheck, title: "สิทธิ์การเข้าถึง", description: "แยกบทบาทผู้ดูแล ผู้จัดการ วิศวกร หัวหน้างาน และช่างเทคนิค" },
] as const;

const workflow = [
  { number: "01", title: "รับและสร้างงาน", description: "บันทึกรายละเอียด ความสำคัญ อุปกรณ์ และกำหนดส่ง" },
  { number: "02", title: "มอบหมายและปฏิบัติงาน", description: "ระบุผู้รับผิดชอบ ติดตามเวลา และแนบหลักฐานหน้างาน" },
  { number: "03", title: "ตรวจสอบและปิดงาน", description: "ตรวจผล วิเคราะห์สาเหตุ สรุปต้นทุน และค้นย้อนหลังได้" },
] as const;

const projectHighlights = [
  { icon: CalendarClock, value: "20+", label: "รายการงานตัวอย่าง", text: "ครอบคลุมงานใหม่ งานระหว่างทำ และงานที่ปิดแล้ว" },
  { icon: Factory, value: "5", label: "โครงการตัวอย่าง", text: "มีทั้งโครงการที่กำลังดำเนินการและโครงการที่สรุปผลแล้ว" },
  { icon: Users, value: "15", label: "บุคลากรตัวอย่าง", text: "ใช้สาธิตการมอบหมายงานและตารางกะของทีมวิศวกรรม" },
] as const;

export default function PublicHomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white [&_section[id]]:scroll-mt-20">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="#home" className="flex items-center gap-3" aria-label="EETMS หน้าแรก">
            <span className="grid size-9 place-items-center rounded-xl bg-cyan-400 text-slate-950"><Zap className="size-5" /></span>
            <span><strong className="block leading-none">EETMS</strong><span className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Student Project</span></span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex" aria-label="เมนูเว็บไซต์">
            <Link href="#about" className="hover:text-white">เกี่ยวกับโครงงาน</Link>
            <Link href="#services" className="hover:text-white">ความสามารถ</Link>
            <Link href="#portfolio" className="hover:text-white">ผลงาน</Link>
            <Link href="#contact" className="hover:text-white">ติดต่อ</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">เข้าสู่ระบบ</Link>
            <details className="relative md:hidden"><summary aria-label="เมนูเว็บไซต์" className="cursor-pointer list-none p-2"><Menu className="size-5 text-slate-300" /></summary><nav aria-label="เมนูมือถือ" className="absolute right-0 top-12 grid w-52 gap-1 rounded-xl border border-white/20 bg-slate-950 p-3 shadow-xl"><Link href="#about" className="rounded-lg p-3 hover:bg-white/10">เกี่ยวกับโครงงาน</Link><Link href="#services" className="rounded-lg p-3 hover:bg-white/10">ความสามารถ</Link><Link href="#portfolio" className="rounded-lg p-3 hover:bg-white/10">ผลงาน</Link><Link href="#contact" className="rounded-lg p-3 hover:bg-white/10">ติดต่อ</Link></nav></details>
          </div>
        </div>
      </header>

      <section id="home" className="relative isolate overflow-hidden">
        <Image src="/images/eetms-engineering-hero.png" alt="ภาพประกอบวิศวกรตรวจสอบอุปกรณ์ด้วยระบบดิจิทัล" fill priority className="object-cover object-center" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/20" />
        <div className="relative mx-auto flex min-h-[680px] max-w-7xl items-center px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">
              <GraduationCap className="size-4" /> โครงงานรายวิชาการออกแบบและพัฒนาเว็บ
            </div>
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">บริหารงานวิศวกรรม<br /><span className="text-cyan-300">ครบ จบ และตรวจสอบได้</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">EETMS คือระบบบริหารจัดการงานและโครงการฝ่ายวิศวกรรม ช่วยรวบรวมการมอบหมายงาน หลักฐานหน้างาน อุปกรณ์ ค่าใช้จ่าย และรายงานไว้ในพื้นที่เดียว</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="#services" className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300">สำรวจความสามารถ <ArrowRight className="size-4" /></Link>
              <Link href="/login" className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-semibold backdrop-blur hover:bg-white/10">ทดลองใช้ระบบ</Link>
            </div>
            <p className="mt-6 text-xs text-slate-400">* ภาพพื้นหลังเป็นภาพประกอบโครงงาน ไม่ใช่ภาพสถานที่หรือบุคคลจริง</p>
          </div>
        </div>
      </section>

      <section id="about" className="bg-white py-20 text-slate-900 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">About the project</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">จากปัญหาในการทำงานจริง<br />สู่ระบบที่ติดตามได้เป็นขั้นตอน</h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-slate-600">
            <p>โครงงาน EETMS เกิดจากประสบการณ์ที่พบเห็นในการทำงานจริง ซึ่งการมอบหมายงาน การติดตามความคืบหน้า การจัดเก็บภาพก่อนและหลังปฏิบัติงาน รวมถึงข้อมูลอุปกรณ์และค่าใช้จ่าย อาจกระจัดกระจายอยู่ในเอกสารหรือช่องทางสื่อสารหลายรูปแบบ</p>
            <p>ผู้จัดทำจึงพัฒนาระบบนี้เพื่อรวบรวมกระบวนการทำงานไว้ในที่เดียว ช่วยให้ทีมเห็นข้อมูลที่จำเป็น ติดตามงาน ตรวจสอบย้อนหลัง และสรุปผลการดำเนินงานได้สะดวกยิ่งขึ้น</p>
            <div className="grid gap-3 pt-3 sm:grid-cols-2">
              {["ลดข้อมูลที่กระจัดกระจาย", "ติดตามผู้รับผิดชอบชัดเจน", "เก็บหลักฐานก่อน–หลัง", "สรุปผลและส่งออกข้อมูล"].map((item) => <div key={item} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-800"><CheckCircle2 className="size-5 text-cyan-600" />{item}</div>)}
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-slate-100 py-20 text-slate-900 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">System capabilities</p><h2 className="mt-3 text-3xl font-bold sm:text-4xl">ความสามารถหลักของ EETMS</h2><p className="mt-4 text-slate-600">ออกแบบให้รองรับวงจรงานฝ่ายวิศวกรรมตั้งแต่รับงานจนถึงการสรุปผล</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><span className="grid size-12 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><Icon className="size-6" /></span><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 leading-7 text-slate-600">{description}</p></article>)}
          </div>
        </div>
      </section>

      <section id="portfolio" className="bg-slate-950 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="relative min-h-[440px] overflow-hidden rounded-3xl border border-white/10">
              <Image src="/images/eetms-engineering-hero.png" alt="ตัวอย่างการประยุกต์ใช้ระบบ EETMS ในงานวิศวกรรม" fill className="object-cover object-[70%_center]" sizes="(min-width: 1024px) 50vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6"><span className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950">ภาพประกอบโครงงาน</span><h3 className="mt-3 text-xl font-semibold">เชื่อมข้อมูลจากหน้างานสู่รายงานดิจิทัล</h3></div>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Portfolio & activities</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">ตัวอย่างข้อมูลสำหรับสาธิตระบบ</h2>
              <p className="mt-4 leading-8 text-slate-300">ระบบมีข้อมูลจำลองเพื่อให้อาจารย์ทดลองดูขั้นตอนการทำงาน รายละเอียดโครงการ การมอบหมาย และรายงาน โดยไม่มีการนำข้อมูลภายในของสถานประกอบการมาเผยแพร่</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {projectHighlights.map(({ icon: Icon, value, label, text }) => <article key={label} className="rounded-2xl border border-white/10 bg-white/5 p-5"><Icon className="size-5 text-cyan-300" /><p className="mt-4 text-3xl font-bold">{value}</p><h3 className="mt-1 font-semibold text-cyan-100">{label}</h3><p className="mt-2 text-xs leading-5 text-slate-400">{text}</p></article>)}
              </div>
              <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200">เปิดระบบสาธิต <ExternalLink className="size-4" /></Link>
            </div>
          </div>
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {workflow.map((item) => <article key={item.number} className="rounded-2xl border border-white/10 p-6"><span className="text-sm font-bold text-cyan-300">{item.number}</span><h3 className="mt-4 text-lg font-semibold">{item.title}</h3><p className="mt-2 leading-7 text-slate-400">{item.description}</p></article>)}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-white py-20 text-slate-900 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">Contact</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">ข้อมูลผู้จัดทำ</h2>
            <div className="mt-8 rounded-3xl bg-slate-950 p-7 text-white">
              <div className="flex items-center gap-4"><span className="grid size-16 place-items-center rounded-2xl bg-cyan-400 text-xl font-bold text-slate-950">NJ</span><div><h3 className="text-xl font-semibold">ณัฐพล จรรยา</h3><p className="text-sm text-slate-400">Nuttapon Junya · รหัสนักศึกษา 6831210003</p></div></div>
              <dl className="mt-7 space-y-4 text-sm text-slate-300">
                <div className="flex gap-3"><GraduationCap className="mt-0.5 size-5 shrink-0 text-cyan-300" /><div><dt className="font-medium text-white">นักศึกษาชั้นปีที่ 3</dt><dd>สาขาเทคโนโลยีสารสนเทศดิจิทัล คณะนวัตกรรม มหาวิทยาลัยตาปี</dd></div></div>
                <div className="flex gap-3"><Mail className="size-5 shrink-0 text-cyan-300" /><a href="mailto:6831210003@tapee.ac.th" className="hover:text-white">6831210003@tapee.ac.th</a></div>
                <div className="flex gap-3"><Phone className="size-5 shrink-0 text-cyan-300" /><a href="tel:0971928804" className="hover:text-white">097-192-8804</a></div>
                <div className="flex gap-3"><Github className="size-5 shrink-0 text-cyan-300" /><a href="https://github.com/Znell1126" target="_blank" rel="noreferrer" className="hover:text-white">github.com/Znell1126</a></div>
                <div className="flex gap-3"><MapPin className="size-5 shrink-0 text-cyan-300" /><a href="https://www.google.com/maps/search/?api=1&query=มหาวิทยาลัยตาปี" target="_blank" rel="noreferrer" className="hover:text-white">มหาวิทยาลัยตาปี จังหวัดสุราษฎร์ธานี</a></div>
              </dl>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7 sm:p-8">
            <h3 className="text-xl font-semibold">ติดต่อเกี่ยวกับโครงงาน</h3>
            <p className="mt-4 leading-8 text-slate-600">สอบถามการใช้งานหรือเสนอแนะเกี่ยวกับ EETMS ได้ทางอีเมลและโทรศัพท์ของผู้จัดทำ</p>
            <a href="mailto:6831210003@tapee.ac.th?subject=EETMS" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 font-semibold text-white hover:bg-cyan-800"><Mail className="size-4" />เขียนอีเมลถึงผู้จัดทำ</a>
            <p className="mt-3 text-sm text-slate-600">ปุ่มนี้จะเปิดแอปอีเมลของคุณ หรือคัดลอกอีเมลด้านข้างไปใช้ได้</p>
            <div className="mt-8 border-t border-slate-200 pt-7"><h3 className="font-semibold">รายละเอียดรายวิชา</h3><p className="mt-3 leading-8 text-slate-600">การออกแบบและพัฒนาเว็บ<br />อาจารย์วารินี กลิ่งทอง<br />มหาวิทยาลัยตาปี</p><a href="https://github.com/Znell1126/eetms" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 font-medium text-cyan-800">ดูซอร์สโค้ดโครงงาน <ExternalLink className="size-4" /></a></div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-slate-950 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 text-sm text-slate-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><p>© 2026 Nuttapon Junya · EETMS Student Project</p><p>รายวิชาการออกแบบและพัฒนาเว็บ · อาจารย์วารินี กลิ่งทอง</p></div>
      </footer>
    </main>
  );
}
