import { phone } from "./phone";
import { car } from "./car";
import type { Domain } from "./types";

// إضافة مجال جديد = ملف جديد + سطر هنا. مفيش أي كود تاني بيتغير.
export const domains: Domain[] = [phone, car];
export const getDomain = (id: string) => domains.find((d) => d.id === id);
