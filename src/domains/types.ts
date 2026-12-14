// كل مجال = ملف بيانات بالشكل ده. المحرك (Scene + الحجز + الـ AI) ميعرفش حاجة عن موبايل ولا عربية.
export type Shape =
  | { t: "box"; size: [number, number, number] }
  | { t: "cyl"; r: number; h: number };

export type Placed = {
  shape: Shape;
  pos: [number, number, number];
  rot?: [number, number, number];
  color: string;
};

export type Part = {
  id: string; // لازم يكون اسم الـ mesh نفسه لما تستبدل الأشكال بموديل GLB
  name: string;
  price: number; // EGP
  minutes: number;
  model: Placed;
};

export type Domain = {
  id: string;
  label: string;
  accent: string;
  distance: number; // بعد الكاميرا
  floorY: number; // مستوى الأرضية في المشهد
  height: number; // ارتفاع المجسم (لحركة مسح الأشعة)
  shell: Placed[]; // الهيكل الخارجي: بيبقى شفاف في وضع الأشعة
  parts: Part[];
};
