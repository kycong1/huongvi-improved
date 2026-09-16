import { NavLink } from "react-router";
import { ArrowRight, Star, MapPin, Clock, Phone, Quote, ChevronLeft, ChevronRight, Sparkles, Gift, Award, Mail } from "lucide-react";
import { motion } from "motion/react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useData } from "../contexts/DataContext";
import { useState } from "react";

const API_BASE = 'http://localhost:3003';
function imageUrl(src: string | undefined | null) {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${API_BASE}${src}`;
}

const TESTIMONIALS = [
  {
    name: "Lê Minh Anh",
    role: "Khách hàng thân thiết",
    quote:
      "Không gian sang trọng, món ăn được trình bày như một tác phẩm nghệ thuật. Bò Wagyu ở đây thực sự xuất sắc!",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200",
  },
  {
    name: "Phạm Quốc Bảo",
    role: "Food blogger",
    quote: "Dịch vụ tận tâm, đầu bếp rất chú trọng vào từng chi tiết nhỏ. Đây là nơi tôi luôn chọn cho các dịp đặc biệt.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200",
  },
  {
    name: "Hoàng Thị Lan",
    role: "Khách hàng",
    quote: "Đặt bàn dễ dàng, nhân viên thân thiện và món tráng miệng thì tuyệt vời. Chắc chắn sẽ quay lại!",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200",
  },
];

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600",
];

const PROMOTIONS = [
  {
    title: "Ưu đãi cuối tuần",
    desc: "Giảm 20% cho tất cả các món khai vị vào Thứ 7 & Chủ Nhật",
    icon: Gift,
    color: "from-amber-500 to-orange-600",
  },
  {
    title: "Sinh nhật hoàn hảo",
    desc: "Tặng bánh kem và chai vang miễn phí cho bữa tiệc sinh nhật trên 4 người",
    icon: Sparkles,
    color: "from-rose-500 to-pink-600",
  },
  {
    title: "Hội viên VIP",
    desc: "Tích điểm đổi quà & ưu đãi đặc biệt dành riêng cho hội viên thân thiết",
    icon: Award,
    color: "from-purple-500 to-indigo-600",
  },
];

export function Home() {
  const { menuItems } = useData();
  const featuredItems = menuItems.filter((item) => item.status === "active" && item.featured).slice(0, 3);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      alert("Cảm ơn bạn đã đăng ký nhận tin! Chúng tôi sẽ gửi ưu đãi đến email của bạn.");
      setNewsletterEmail("");
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwcmVzdGF1cmFudCUyMGludGVyaW9yfGVufDF8fHx8MTc4MjA1ODE5M3ww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Restaurant Interior"
            className="w-full h-full object-cover brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-stone-900/30"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4"
          >
            <span className="inline-block px-4 py-1.5 bg-amber-600/80 backdrop-blur-sm rounded-full text-xs font-semibold tracking-wider uppercase">
              Nhà hàng sang trọng · Từ 2015
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-serif font-bold mb-6 drop-shadow-lg"
          >
            Tinh hoa ẩm thực <br /> <span className="text-amber-500 italic">đương đại</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-stone-200 mb-10 max-w-2xl mx-auto font-light"
          >
            Khám phá sự giao thoa tuyệt vời giữa nguyên liệu tươi ngon nhất và nghệ thuật chế biến đỉnh cao tại
            Hương Vị.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <NavLink
              to="/reservations"
              className="px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-medium transition-all transform hover:scale-105 shadow-xl shadow-amber-600/30"
            >
              Đặt bàn ngay
            </NavLink>
            <NavLink
              to="/menu"
              className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-full font-medium transition-all"
            >
              Xem thực đơn
            </NavLink>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-xs flex flex-col items-center gap-2"
        >
          <span>Khám phá</span>
          <div className="w-0.5 h-6 bg-white/30 rounded-full"></div>
        </motion.div>
      </section>

      {/* Promotions */}
      <section className="py-16 bg-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">Khuyến Mãi Đặc Biệt</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROMOTIONS.map((promo, idx) => {
              const Icon = promo.icon;
              return (
                <motion.div
                  key={promo.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative overflow-hidden rounded-2xl group cursor-pointer"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${promo.color} opacity-90`}></div>
                  <div className="relative p-8 text-white">
                    <Icon className="w-10 h-10 mb-4 opacity-80" />
                    <h3 className="text-xl font-bold mb-2">{promo.title}</h3>
                    <p className="text-sm opacity-90">{promo.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Món Ngon Nổi Bật</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full mb-4"></div>
            <p className="text-stone-500 max-w-xl mx-auto">Những món ăn được khách hàng yêu thích nhất, chế biến từ nguyên liệu tươi ngon nhất.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -8 }}
                className="bg-white rounded-2xl overflow-hidden shadow-lg border border-stone-100 group"
              >
                <div className="h-56 overflow-hidden relative">
                  <ImageWithFallback
                    src={imageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-stone-900 font-serif">{item.name}</h3>
                    <span className="text-lg font-bold text-amber-600 whitespace-nowrap ml-2">{item.price}</span>
                  </div>
                  <p className="text-stone-500 text-sm mb-4 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(item.rating ?? 5) ? "fill-current" : "fill-none stroke-current opacity-30"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-stone-400">{item.rating ? Number(item.rating).toFixed(1) : "0.0"}/5</span>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* CTA card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="bg-gradient-to-br from-amber-600 to-amber-800 rounded-2xl overflow-hidden shadow-lg flex flex-col"
            >
              <div className="p-8 flex flex-col h-full justify-center text-center flex-1">
                <h3 className="text-2xl font-bold text-white font-serif mb-3">Khám phá thêm</h3>
                <p className="text-amber-100 text-sm mb-6">
                  Trải nghiệm thực đơn đa dạng hơn 50 món ăn được chế biến công phu.
                </p>
                <NavLink
                  to="/menu"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-amber-700 rounded-full font-semibold hover:bg-amber-50 transition-colors mx-auto"
                >
                  Xem toàn bộ thực đơn <ArrowRight className="w-4 h-4" />
                </NavLink>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Không Gian & Ẩm Thực</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {GALLERY_IMAGES.map((src, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`overflow-hidden rounded-2xl ${idx === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
                >
                  <ImageWithFallback
                    src={src}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700 min-h-[200px]"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-stone-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6 text-amber-500">
                Câu Chuyện Của Chúng Tôi
              </h2>
              <p className="text-stone-300 leading-relaxed mb-6">
                Được thành lập từ năm 2015, Hương Vị khởi nguồn từ niềm đam mê mãnh liệt với ẩm thực Á - Âu. Chúng tôi
                tin rằng mỗi bữa ăn không chỉ là nạp năng lượng, mà còn là một cuộc hành trình của các giác quan.
              </p>
              <p className="text-stone-300 leading-relaxed mb-8">
                Với bếp trưởng giàu kinh nghiệm cùng đội ngũ nhân viên tận tâm, chúng tôi cam kết mang đến những đĩa
                thức ăn không chỉ ngon miệng, đẹp mắt mà còn chứa đựng tình yêu nghệ thuật ẩm thực.
              </p>
              <div className="grid grid-cols-3 gap-6 text-center border-t border-stone-800 pt-8">
                <div>
                  <div className="text-3xl font-bold text-amber-500 mb-1">10+</div>
                  <div className="text-sm text-stone-400">Năm Kinh Nghiệm</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-amber-500 mb-1">50+</div>
                  <div className="text-sm text-stone-400">Món Ăn Đặc Sắc</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-amber-500 mb-1">5k+</div>
                  <div className="text-sm text-stone-400">Khách Hàng Hài Lòng</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
                  alt="Bếp trưởng đang chế biến món ăn"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-amber-600 p-6 rounded-xl shadow-xl max-w-[200px] hidden md:block">
                <p className="font-serif italic text-white leading-tight">
                  "Chúng tôi không chỉ nấu ăn, chúng tôi tạo ra trải nghiệm."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">Khách Hàng Nói Gì</h2>
            <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-stone-100 relative"
              >
                <Quote className="w-8 h-8 text-amber-200 mb-4" />
                <p className="text-stone-600 leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-amber-200">
                    <ImageWithFallback src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-semibold text-stone-900 text-sm">{t.name}</div>
                    <div className="text-xs text-stone-500">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-amber-600">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <Mail className="w-10 h-10 text-white/80 mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-3">Đăng Ký Nhận Tin</h2>
          <p className="text-amber-100 mb-8">Nhận ưu đãi đặc biệt và món mới hàng tháng qua email của bạn.</p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Email của bạn..."
              required
              className="flex-1 px-5 py-3.5 rounded-full text-stone-800 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
            />
            <button
              type="submit"
              className="px-8 py-3.5 bg-stone-900 hover:bg-stone-800 text-white rounded-full font-medium transition-colors text-sm whitespace-nowrap"
            >
              Đăng ký
            </button>
          </form>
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