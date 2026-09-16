import { motion } from "motion/react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Award, ChefHat, Heart, Leaf, MapPin, Clock, Phone, Quote, Star, Users } from "lucide-react";

const VALUES = [
  {
    icon: ChefHat,
    title: "Đầu bếp tài hoa",
    desc: "Đội ngũ đầu bếp giàu kinh nghiệm từ các nhà hàng 5 sao, luôn sáng tạo và tận tâm với từng món ăn.",
  },
  {
    icon: Leaf,
    title: "Nguyên liệu tươi sạch",
    desc: "Cam kết sử dụng nguyên liệu tươi ngon nhất từ các nguồn cung ứng uy tín, đảm bảo an toàn vệ sinh thực phẩm.",
  },
  {
    icon: Heart,
    title: "Dịch vụ tận tâm",
    desc: "Mỗi nhân viên đều được đào tạo chuyên nghiệp để mang đến trải nghiệm phục vụ hoàn hảo nhất.",
  },
  {
    icon: Star,
    title: "Không gian đẳng cấp",
    desc: "Thiết kế sang trọng, ấm cúng, kết hợp hài hòa giữa nét đẹp truyền thống và hiện đại.",
  },
];

const TIMELINE = [
  { year: "2015", event: "Thành lập Nhà hàng Hương Vị", desc: "Ra đời từ niềm đam mê ẩm thực, Hương Vị mở cửa phục vụ những thực khách đầu tiên." },
  { year: "2017", event: "Đạt giải Nhà hàng mới xuất sắc", desc: "Được vinh danh bởi Hiệp hội Ẩm thực Việt Nam với phong cách phục vụ chuyên nghiệp." },
  { year: "2019", event: "Mở rộng không gian", desc: "Nâng cấp cơ sở vật chất, mở thêm khu VIP và phòng tiệc riêng sang trọng." },
  { year: "2021", event: "Đầu bếp Michelin", desc: "Bếp trưởng của Hương Vị đạt chứng nhận Michelin, khẳng định đẳng cấp ẩm thực." },
  { year: "2024", event: "Top 10 Nhà hàng Việt Nam", desc: "Lọt vào danh sách những nhà hàng được yêu thích nhất cả nước." },
];

const ACHIEVEMENTS = [
  { icon: Users, value: "50.000+", label: "Khách hàng hài lòng" },
  { icon: Award, value: "15+", label: "Giải thưởng ẩm thực" },
  { icon: ChefHat, value: "25+", label: "Đầu bếp chuyên nghiệp" },
  { icon: Star, value: "4.9/5", label: "Đánh giá trung bình" },
];

export function About() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200"
            alt="Restaurant interior"
            className="w-full h-full object-cover brightness-[0.3]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/50 via-transparent to-stone-900/80"></div>
        </div>
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 bg-amber-600/80 backdrop-blur-sm rounded-full text-xs font-semibold tracking-wider uppercase mb-6">
              Về Chúng Tôi
            </span>
            <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4">Câu Chuyện Hương Vị</h1>
            <p className="text-lg md:text-xl text-stone-200 max-w-2xl mx-auto font-light">
              Hơn một thập kỷ chinh phục thực khách bằng tình yêu ẩm thực và sự hoàn hảo trong từng chi tiết.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-6">
                Tinh Hoa Ẩm Thực <span className="text-amber-600">Đương Đại</span>
              </h2>
              <div className="w-20 h-1 bg-amber-500 rounded-full mb-6"></div>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  <strong className="text-stone-900">Nhà hàng Hương Vị</strong> được thành lập từ năm 2015, 
                  khởi nguồn từ niềm đam mê mãnh liệt với ẩm thực Á - Âu của người sáng lập. 
                  Chúng tôi tin rằng mỗi bữa ăn không chỉ đơn thuần là nạp năng lượng, 
                  mà còn là một cuộc hành trình của các giác quan.
                </p>
                <p>
                  Với triết lý <strong className="text-amber-600">"Tinh hoa từ nguyên liệu, cảm hứng từ truyền thống"</strong>, 
                  chúng tôi kết hợp những nguyên liệu tươi ngon nhất với kỹ thuật chế biến đỉnh cao, 
                  tạo nên những món ăn vừa quen thuộc vừa mới lạ, chạm đến trái tim thực khách.
                </p>
                <p>
                  Đội ngũ đầu bếp của chúng tôi, dẫn dắt bởi bếp trưởng từng đạt chứng nhận Michelin, 
                  luôn không ngừng sáng tạo để mang đến những trải nghiệm ẩm thực độc đáo, 
                  kết hợp hài hòa giữa hương vị truyền thống Việt Nam và phong cách hiện đại quốc tế.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1552566626-52f8b828add9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
                  alt="Chef preparing food"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-amber-600 p-6 rounded-xl shadow-xl max-w-[220px] hidden md:block">
                <Quote className="w-6 h-6 text-white/60 mb-2" />
                <p className="text-white text-sm italic leading-relaxed">
                  "Nấu ăn là nghệ thuật, và nhà hàng là sân khấu của chúng tôi."
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-16 bg-amber-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {ACHIEVEMENTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="text-center text-white"
                >
                  <Icon className="w-8 h-8 mx-auto mb-3 opacity-80" />
                  <div className="text-3xl md:text-4xl font-bold mb-1">{item.value}</div>
                  <div className="text-sm text-amber-100">{item.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Giá Trị Cốt Lõi</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
            <p className="text-stone-500 mt-4 max-w-xl mx-auto">
              Những giá trị làm nên thương hiệu Hương Vị, cam kết mang đến trải nghiệm tốt nhất cho thực khách.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl p-8 shadow-sm border border-stone-100 text-center hover:shadow-lg hover:border-amber-200 transition-all"
                >
                  <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 mb-3">{item.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Lịch Sử Phát Triển</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
          </div>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-amber-200 -translate-x-1/2"></div>
            {TIMELINE.map((item, idx) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                className={`relative flex items-start gap-8 mb-12 ${
                  idx % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                <div className={`flex-1 ${idx % 2 === 0 ? "md:text-right" : "md:text-left"} hidden md:block`}>
                  <h3 className="text-xl font-bold text-stone-900 mb-1">{item.event}</h3>
                  <p className="text-stone-500 text-sm">{item.desc}</p>
                </div>
                <div className="relative flex-shrink-0 z-10">
                  <div className="w-16 h-16 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-lg">
                    {item.year}
                  </div>
                </div>
                <div className="flex-1 md:hidden">
                  <h3 className="text-lg font-bold text-stone-900 mb-1">{item.event}</h3>
                  <p className="text-stone-500 text-sm">{item.desc}</p>
                </div>
                <div className={`flex-1 ${idx % 2 !== 0 ? "md:text-right" : "md:text-left"} hidden md:block`}>
                  {idx % 2 !== 0 ? (
                    <>
                      <h3 className="text-xl font-bold text-stone-900 mb-1">{item.event}</h3>
                      <p className="text-stone-500 text-sm">{item.desc}</p>
                    </>
                  ) : (
                    <div></div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Đội Ngũ Của Chúng Tôi</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
            <p className="text-stone-500 mt-4 max-w-xl mx-auto">
              Những con người tận tâm, cùng nhau tạo nên những trải nghiệm ẩm thực đáng nhớ.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Ngọ Công Kỳ",
                role: "Bếp trưởng điều hành",
                quote: "Đam mê ẩm thực là động lực để tôi sáng tạo mỗi ngày.",
                image: "/image/z7794518955768_52ac15f9060d1bf5b3729a01d925f6d5.jpg",
              },
              {
                name: "Nguyễn Công Vinh",
                role: "Quản lý nhà hàng",
                quote: "Mỗi thực khách đến với Hương Vị đều là người thân trong gia đình.",
                image: "/image/z7267747575604_2a061cdd2e3204771e1b9f59346e4bfc.jpg",
              },
              {
                name: "Võ Minh Đức",
                role: "Bếp trưởng món Á",
                quote: "Truyền thống là nền tảng, sáng tạo là tương lai.",
                image: "/image/z7274437296087_dbc47f39cf668efb22dfe6717679236d.jpg",
              },
            ].map((member, idx) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100"
              >
                <div className="h-64 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-stone-900">{member.name}</h3>
                  <p className="text-amber-600 text-sm font-medium mb-3">{member.role}</p>
                  <p className="text-stone-500 text-sm italic">"{member.quote}"</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit Us */}
      <section className="py-16 bg-white border-t border-stone-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-2 p-6 rounded-2xl hover:bg-stone-50 transition-colors">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <p className="font-semibold text-stone-900">Địa chỉ</p>
            <p className="text-sm text-stone-500">123 Đường Ẩm Thực, Quận 1, TP. Hồ Chí Minh</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-6 rounded-2xl hover:bg-stone-50 transition-colors">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <p className="font-semibold text-stone-900">Giờ mở cửa</p>
            <p className="text-sm text-stone-500">T2–T6: 10:00–22:00 · T7–CN: 09:00–23:00</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-6 rounded-2xl hover:bg-stone-50 transition-colors">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center">
              <Phone className="w-6 h-6" />
            </div>
            <p className="font-semibold text-stone-900">Liên hệ</p>
            <p className="text-sm text-stone-500">(084) 123 456 789</p>
          </div>
        </div>
      </section>
    </div>
  );
}