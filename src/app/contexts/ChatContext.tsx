import { createContext, useContext, useState, ReactNode, useRef, useCallback } from "react";

export type ChatMessage = {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
};

interface ChatContextType {
  messages: ChatMessage[];
  isOpen: boolean;
  unreadCount: number;
  sendMessage: (text: string) => void;
  toggleChat: () => void;
  openChat: () => void;
  closeChat: () => void;
  clearMessages: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Keyword-based responses (no API key needed)
const FAQ_RESPONSES: { keywords: string[]; response: string }[] = [
  {
    keywords: ["địa chỉ", "ở đâu", "đường đi", "cách đến"],
    response: "📍 Nhà hàng Hương Vị tọa lạc tại **123 Đường Ẩm Thực, Quận 1, TP. Hồ Chí Minh**. Rất dễ tìm thấy, bạn có thể dùng taxi hoặc xe ôm công nghệ đều tiện lợi!",
  },
  {
    keywords: ["giờ", "mở cửa", "đóng cửa", "khi nào"],
    response: "🕐 Giờ mở cửa của Hương Vị:\n• Thứ 2 - Thứ 6: 10:00 - 22:00\n• Thứ 7 - Chủ Nhật: 09:00 - 23:00\nChúng tôi mở cửa tất cả các ngày trong tuần!",
  },
  {
    keywords: ["đặt bàn", "reservation", "book", "đặt chỗ"],
    response: "🍽️ Để đặt bàn tại Hương Vị, bạn có thể:\n• Đặt trực tiếp trên website qua trang **Đặt bàn**\n• Gọi hotline **(084) 123 456 789**\n• Hoặc để lại thông tin, chúng tôi sẽ liên hệ lại ngay!",
  },
  {
    keywords: ["menu", "thực đơn", "món ăn", "đồ ăn", "món gì"],
    response: "📋 Thực đơn của Hương Vị rất đa dạng với các món:\n• **Khai vị:** Súp Hải Sản Vi Cá (250.000đ), Gỏi Cuốn Tôm Thịt (180.000đ)\n• **Món chính:** Bò Wagyu Nướng Đá (1.250.000đ), Cá Hồi Áp Chảo (450.000đ)\n• **Tráng miệng:** Panna Cotta (120.000đ), Tiramisu (150.000đ)\n• **Đồ uống:** Trà trái cây (85.000đ), Vang đỏ Bordeaux (280.000đ)\n👉 Xem chi tiết tại trang **Thực đơn** trên website!",
  },
  {
    keywords: ["giá", "bao nhiêu tiền", "đắt", "rẻ", "khuyến mãi", "giảm giá"],
    response: "💰 Thông tin giá & khuyến mãi hiện tại:\n• Giá các món từ **85.000đ - 1.250.000đ**\n• 🎉 **Ưu đãi cuối tuần:** Giảm 20% món khai vị Thứ 7 & Chủ Nhật\n• 🎂 **Sinh nhật:** Tặng bánh kem + chai vang cho tiệc trên 4 người\n• 👑 **Hội viên VIP:** Tích điểm đổi quà & ưu đãi đặc biệt",
  },
  {
    keywords: ["liên hệ", "hotline", "số điện thoại", "gọi", "email", "contact"],
    response: "📞 Thông tin liên hệ Hương Vị:\n• Hotline: **(084) 123 456 789**\n• Email: **info@huongvi.vn**\n• Website: **huongvi.vn**\n• Địa chỉ: 123 Đường Ẩm Thực, Quận 1, TP. HCM",
  },
  {
    keywords: ["gửi xe", "đỗ xe", "parking", "xe hơi", "xe máy"],
    response: "🅿️ Nhà hàng có bãi đỗ xe rộng rãi, miễn phí cho khách hàng:\n• Xe hơi: Có bãi đỗ riêng với bảo vệ trông giữ\n• Xe máy: Bãi gửi xe ngay trước nhà hàng",
  },
  {
    keywords: ["wifi", "internet", "mạng"],
    response: "📶 Nhà hàng có Wifi miễn phí tốc độ cao. Bạn vui lòng hỏi nhân viên để được cung cấp mật khẩu khi đến nhà hàng nhé!",
  },
];

function getBotResponse(userMessage: string): string {
  const lowerMsg = userMessage.toLowerCase();
  
  // Check for greetings
  if (/^(chào|hello|hi|helo|chao|xin chào|hey|hí|hế lô)/i.test(lowerMsg)) {
    return "Xin chào! 👋 Chào mừng bạn đến với **Nhà hàng Hương Vị**. Tôi có thể giúp gì cho bạn? (Ví dụ: hỏi về thực đơn, đặt bàn, giờ mở cửa...)";
  }
  
  // Check for thanks
  if (/^(cảm ơn|cám ơn|thanks|thank)/i.test(lowerMsg)) {
    return "Cảm ơn bạn! 😊 Nếu cần thêm thông tin gì, đừng ngần ngại hỏi tôi nhé. Chúc bạn một ngày tuyệt vời!";
  }
  
  // Check for goodbye
  if (/^(tạm biệt|bye|goodbye|bái bai|chào tạm biệt)/i.test(lowerMsg)) {
    return "Tạm biệt bạn! 👋 Hẹn gặp lại tại **Nhà hàng Hương Vị**. Chúc bạn luôn vui vẻ và ngon miệng!";
  }

  // Check against FAQ keywords
  for (const faq of FAQ_RESPONSES) {
    if (faq.keywords.some((keyword) => lowerMsg.includes(keyword))) {
      return faq.response;
    }
  }
  
  // Default response
  return "Cảm ơn bạn đã quan tâm! 💬 Tôi có thể giúp bạn các thông tin sau:\n\n• 🏠 **Địa chỉ & giờ mở cửa**\n• 📋 **Thực đơn & giá cả**\n• 🍽️ **Đặt bàn**\n• 🎉 **Khuyến mãi**\n• 📞 **Liên hệ**\n\nBạn muốn hỏi về vấn đề gì ạ?";
}

let messageIdCounter = 0;

function generateId(): string {
  messageIdCounter += 1;
  return `msg-${Date.now()}-${messageIdCounter}`;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      text: "Xin chào! Chào mừng bạn đến với Nhà hàng Hương Vị. Tôi có thể giúp gì cho bạn?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const hasOpened = useRef(false);
  const isProcessing = useRef(false);
  const messagesRef = useRef(messages);
  
  // Keep ref in sync with state
  messagesRef.current = messages;

  const sendMessage = useCallback((text: string) => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    const userMsg: ChatMessage = {
      id: generateId(),
      text,
      sender: "user",
      timestamp: new Date(),
    };

    // Add user message to state
    setMessages((prev) => [...prev, userMsg]);

    // Simulate a brief delay then respond using keyword-based system
    setTimeout(() => {
      const botText = getBotResponse(text);

      const botMsg: ChatMessage = {
        id: generateId(),
        text: botText,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      isProcessing.current = false;
    }, 500);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnreadCount(0);
        hasOpened.current = true;
      }
      return next;
    });
  }, []);

  const openChat = useCallback(() => {
    setIsOpen(true);
    setUnreadCount(0);
    hasOpened.current = true;
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: generateId(),
        text: "Xin chào! Chào mừng bạn đến với Nhà hàng Hương Vị. Tôi có thể giúp gì cho bạn?",
        sender: "bot",
        timestamp: new Date(),
      },
    ]);
  }, []);

  return (
    <ChatContext.Provider
      value={{ messages, isOpen, unreadCount, sendMessage, toggleChat, openChat, closeChat, clearMessages }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within ChatProvider");
  }
  return context;
}