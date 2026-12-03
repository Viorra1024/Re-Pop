import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Headphones,
  MessageCircle,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Language, SupportLanguage } from '../types';

interface AiSupportWidgetProps {
  appLang: Language;
  onShowToast: (message: string, icon?: 'heart' | 'check') => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'human';
  text: string;
  time: string;
}

type FaqKey = 'return_policy' | 'mystery_qr' | 'tax_refund';

const SUPPORT_COPY: Record<
  SupportLanguage,
  {
    widgetButton: string;
    headerTitle: string;
    aiBadge: string;
    welcome: string;
    inputPlaceholder: string;
    escalateBtn: string;
    escalatedStatus: string;
    escalatedReply: string;
    faqs: Record<FaqKey, { label: string; answer: string }>;
    fallbackReply: string;
  }
> = {
  en: {
    widgetButton: 'RE:POP AI Support',
    headerTitle: 'RE:POP AI Support',
    aiBadge: 'AI Assistant',
    welcome:
      'Hi! I am the RE:POP AI Assistant for Seongsu-dong pop-ups. Tap a quick topic below or ask me anything in EN, KR, JP, or CN.',
    inputPlaceholder: 'Ask about queues, returns, or tax refund...',
    escalateBtn: 'Talk to Human Agent (<10 min)',
    escalatedStatus: 'Human concierge requested · Est. wait <10 min',
    escalatedReply:
      'Ticket #SS-482 created. A bilingual Seongsu RE:POP concierge has joined your queue and will reply here in under 10 minutes.',
    faqs: {
      return_policy: {
        label: '7-day return policy',
        answer:
          'Unopened pre-order and Mystery Drop items are eligible for a full refund within 7 days of pickup. Bring the sealed item and your RE:POP QR receipt to the Seongsu Hub desk (Yeonmujang-gil 45) or tap Human Agent to start a return.',
      },
      mystery_qr: {
        label: 'Mystery Drop QR pickup',
        answer:
          'Mystery Drop boxes are in-store pickup only during the final 3 hours before close. After checkout, show your MYST-SS QR code to the pop-up host before closing time—stock is POS-verified in real time.',
      },
      tax_refund: {
        label: 'Tax Refund',
        answer:
          'Toggle "Instant VAT Refund (Ephemeral Passport Token)" in checkout on eligible orders (₩15,000+). Your tourist VAT refund is deducted upfront and your passport token is auto-purged immediately under Korea PIPA privacy rules.',
      },
    },
    fallbackReply:
      'Got it! For live Seongsu-dong pop-up queues, timed QR passes, or Mystery Drop pickups, check the active tab—or tap "Talk to Human Agent (<10 min)" below for direct concierge help.',
  },
  kr: {
    widgetButton: 'RE:POP AI 고객지원',
    headerTitle: 'RE:POP AI 지원',
    aiBadge: 'AI 어시스턴트',
    welcome:
      '안녕하세요! 성수동 팝업 안내를 돕는 RE:POP AI 어시스턴트입니다. 아래 자주 묻는 질문을 누르거나 편하게 질문해주세요.',
    inputPlaceholder: '대기열, 반품, 즉시 환급에 대해 물어보세요...',
    escalateBtn: '상담원 연결 (<10분)',
    escalatedStatus: '성수 컨시어지 연결 요청됨 · 예상 대기 10분 미만',
    escalatedReply:
      '티켓 #SS-482가 접수되었습니다. 성수 RE:POP 이중언어 전담 상담원이 10분 이내에 바로 답변드릴 예정입니다.',
    faqs: {
      return_policy: {
        label: '7일 이내 반품 정책',
        answer:
          '미개봉 사전예약 상품 및 미스터리 드롭은 픽업 후 7일 이내 전액 환불이 가능합니다. 미개봉 상품과 RE:POP QR 영수증을 성수 허브(연무장길 45)에 제시하거나 상담원 연결로 접수하실 수 있습니다.',
      },
      mystery_qr: {
        label: '미스터리 드롭 QR 픽업',
        answer:
          '미스터리 드롭 박스는 마감 3시간 전 현장 픽업 전용입니다. 결제 후 발급된 MYST-SS QR 코드를 마감 전 팝업 호스트에게 보여주시면 실시간 POS 검증 재고로 바로 수령하실 수 있습니다.',
      },
      tax_refund: {
        label: '외국인 즉시 환급',
        answer:
          '₩15,000 이상 결제 시 체크아웃에서 "외국인 즉시 환급 (일회성 여권 토큰)"을 켜면 부가세 환급액이 결제 총액에서 즉시 차감됩니다. 여권 토큰은 개인정보보호법(PIPA)에 따라 정산 즉시 파기됩니다.',
      },
    },
    fallbackReply:
      '확인했습니다! 성수동 실시간 대기열, QR 입장권, 미스터리 드롭에 대해 안내해드릴 수 있습니다. 현장 확인이 필요하시면 아래 "상담원 연결 (<10분)"을 눌러주세요.',
  },
  jp: {
    widgetButton: 'RE:POP AIサポート',
    headerTitle: 'RE:POP AIサポート',
    aiBadge: 'AIアシスタント',
    welcome:
      'こんにちは！聖水洞ポップアップ専用のRE:POP AIアシスタントです。よくある質問を選ぶか、お気軽にご質問ください。',
    inputPlaceholder: '待ち時間・返品・免税について質問...',
    escalateBtn: '有人スタッフに繋ぐ (<10分)',
    escalatedStatus: 'スタッフ対応をリクエスト済み · 待ち時間 10分未満',
    escalatedReply:
      '受付番号 #SS-482 を発行しました。聖水エリア担当の多言語コンシェルジュが10分以内にご返信いたします。',
    faqs: {
      return_policy: {
        label: '7日間返品ポリシー',
        answer:
          '未開封の事前予約商品・ミステリードロップは受取から7日以内であれば全額返金可能です。未開封のままQRレシートを聖水ハブ（延武場キル45）へお持ちください。',
      },
      mystery_qr: {
        label: 'ミステリードロップQR受取',
        answer:
          'ミステリードロップは閉店3時間前限定の店舗受取専用です。決済後に発行されるQRコードを閉店前に店頭スタッフへご提示ください（POSリアルタイム在庫連動）。',
      },
      tax_refund: {
        label: '即時免税（Tax Refund）',
        answer:
          '₩15,000以上のご決済時に「即時VAT還付（使い捨てパスポートトークン）」をオンにすると、その場で免税額が差し引かれます。韓国PIPA準拠でパスポート情報は保存されません。',
      },
    },
    fallbackReply:
      '承知しました！聖水ポップアップの待ち時間・QR受取・即時免税についてご案内可能です。有人サポートをご希望の場合は下のボタンをタップしてください。',
  },
  cn: {
    widgetButton: 'RE:POP AI 客服',
    headerTitle: 'RE:POP AI 客服',
    aiBadge: 'AI 智能助手',
    welcome:
      '您好！我是圣水洞 RE:POP AI 智能助手。请点击下方常见问题，或直接用中/英/韩/日语提问。',
    inputPlaceholder: '咨询排队、退换货或即时退税...',
    escalateBtn: '转接人工客服 (<10分钟)',
    escalatedStatus: '已申请人工礼宾协助 · 预计等待 <10分钟',
    escalatedReply:
      '工单 #SS-482 已生成。圣水洞多语种人工专员将在 10 分钟内在此为您解答。',
    faqs: {
      return_policy: {
        label: '7天无理由退货政策',
        answer:
          '未拆封的预购商品及盲盒（Mystery Drop）在取货后 7 天内支持全额退款。请携带未拆封商品及 RE:POP 二维码凭证前往圣水中心（演武场路45号）办理。',
      },
      mystery_qr: {
        label: '盲盒二维码自提',
        answer:
          'Mystery Drop 盲盒仅限闭店前 3 小时到店自提。结账后请于闭店前向快闪店工作人员出示 MYST-SS 二维码即可领取，库存由 POS 实时校验。',
      },
      tax_refund: {
        label: '游客即时退税',
        answer:
          '订单满 ₩15,000 即可在结账页开启“即时增值税退税（一次性护照令牌）”，退税金额将直接从总价中立减。遵循韩国 PIPA 隐私法规，结算后立即销毁护照令牌。',
      },
    },
    fallbackReply:
      '收到！我可以为您解答圣水洞快闪店实时排队、二维码核销及即时退税问题。如需人工专员跟进，请点击下方“转接人工客服 (<10分钟)”。',
  },
};

function nowLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const AiSupportWidget: React.FC<AiSupportWidgetProps> = ({
  appLang,
  onShowToast,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [chatLang, setChatLang] = useState<SupportLanguage>(appLang);
  const [inputValue, setInputValue] = useState<string>('');
  const [humanEscalated, setHumanEscalated] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-init',
      sender: 'ai',
      text: SUPPORT_COPY[appLang].welcome,
      time: nowLabel(),
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const copy = SUPPORT_COPY[chatLang];

  // Keep default language synced when top-bar EN/KR changes if user hasn't picked JP/CN
  useEffect(() => {
    setChatLang((prev) => (prev === 'en' || prev === 'kr' ? appLang : prev));
  }, [appLang]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSwitchChatLang = (nextLang: SupportLanguage) => {
    setChatLang(nextLang);
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-${Date.now()}`,
        sender: 'ai',
        text: SUPPORT_COPY[nextLang].welcome,
        time: nowLabel(),
      },
    ]);
  };

  const handleQuickFaq = (faqKey: FaqKey) => {
    const faq = copy.faqs[faqKey];
    const ts = nowLabel();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: faq.label, time: ts },
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: faq.answer, time: ts },
    ]);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    let reply = copy.fallbackReply;
    if (lower.includes('return') || lower.includes('refund') && lower.includes('7') || lower.includes('반품') || lower.includes('返品') || lower.includes('退货')) {
      reply = copy.faqs.return_policy.answer;
    } else if (lower.includes('tax') || lower.includes('vat') || lower.includes('passport') || lower.includes('환급') || lower.includes('면세') || lower.includes('免税') || lower.includes('退税')) {
      reply = copy.faqs.tax_refund.answer;
    } else if (lower.includes('qr') || lower.includes('mystery') || lower.includes('pickup') || lower.includes('픽업') || lower.includes('드롭') || lower.includes('受取') || lower.includes('盲盒')) {
      reply = copy.faqs.mystery_qr.answer;
    }

    const ts = nowLabel();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time: ts },
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: reply, time: ts },
    ]);
    setInputValue('');
  };

  const handleEscalateToHuman = () => {
    if (humanEscalated) return;
    setHumanEscalated(true);
    const ts = nowLabel();
    setMessages((prev) => [
      ...prev,
      { id: `u-esc-${Date.now()}`, sender: 'user', text: copy.escalateBtn, time: ts },
      { id: `h-esc-${Date.now() + 1}`, sender: 'human', text: copy.escalatedReply, time: ts },
    ]);
    onShowToast(copy.escalatedStatus, 'check');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Expanded Support Chat Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={copy.headerTitle}
          className="mb-3 flex w-[calc(100vw-2rem)] sm:w-[392px] max-h-[78vh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#EAE2E8]"
        >
          {/* Dark Header with Explicit AI Assistant Label & 4-Language Switcher */}
          <div className="bg-[#18181B] px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E85A9C] text-white shrink-0">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold truncate">{copy.headerTitle}</h2>
                    <span className="rounded-full bg-white/14 px-2 py-0.5 text-[10px] font-bold text-[#E85A9C] whitespace-nowrap">
                      {copy.aiBadge}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/65 truncate">
                    {humanEscalated
                      ? copy.escalatedStatus
                      : 'Seongsu Concierge · EN / KR / JP / CN'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Support"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 4-Language Switcher (EN / KR / JP / CN) */}
            <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-white/10 p-1">
              {(
                [
                  { id: 'en', label: 'EN' },
                  { id: 'kr', label: 'KR' },
                  { id: 'jp', label: 'JP' },
                  { id: 'cn', label: 'CN' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchChatLang(item.id)}
                  aria-pressed={chatLang === item.id}
                  className={`min-h-[30px] rounded-lg text-xs font-extrabold transition-colors ${
                    chatLang === item.id
                      ? 'bg-white text-[#18181B]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F5EFF4]/50 min-h-[210px] max-h-[300px]">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              const isHuman = msg.sender === 'human';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {!isUser && (
                    <span className="mb-1 text-[10px] font-bold text-[#18181B]/50 flex items-center gap-1 px-1">
                      {isHuman ? (
                        <>
                          <Headphones className="h-3 w-3 text-[#16A34A]" />
                          <span>Seongsu Human Concierge</span>
                        </>
                      ) : (
                        <>
                          <Bot className="h-3 w-3 text-[#E85A9C]" />
                          <span>{copy.aiBadge}</span>
                        </>
                      )}
                      <span>· {msg.time}</span>
                    </span>
                  )}
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#18181B] text-white rounded-br-sm'
                        : isHuman
                        ? 'bg-[#16A34A]/12 border border-[#16A34A]/30 text-[#18181B] rounded-bl-sm'
                        : 'bg-white border border-[#EAE2E8] text-[#18181B] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick FAQ Buttons + Human Agent Escalation */}
          <div className="border-t border-[#EAE2E8] bg-white px-4 pt-3 pb-2.5 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(['return_policy', 'mystery_qr', 'tax_refund'] as FaqKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickFaq(key)}
                  className="rounded-full bg-[#F5EFF4] border border-[#EAE2E8] px-3 py-1.5 text-[11px] font-bold text-[#18181B] hover:border-[#E85A9C] hover:text-[#E85A9C] transition-colors whitespace-nowrap"
                >
                  {copy.faqs[key].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleEscalateToHuman}
              disabled={humanEscalated}
              className={`w-full min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
                humanEscalated
                  ? 'bg-[#16A34A]/12 text-[#16A34A] border border-[#16A34A]/30 cursor-default'
                  : 'bg-[#F5EFF4] text-[#18181B] hover:bg-[#18181B] hover:text-white border border-[#EAE2E8]'
              }`}
            >
              {humanEscalated ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{copy.escalatedStatus}</span>
                </>
              ) : (
                <>
                  <Headphones className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>{copy.escalateBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Text Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2 border-t border-[#EAE2E8] bg-white px-3.5 py-2.5"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={copy.inputPlaceholder}
              className="flex-1 min-h-[40px] rounded-xl bg-[#F5EFF4] px-3.5 text-xs sm:text-sm text-[#18181B] placeholder:text-[#18181B]/45 focus:outline-none focus:ring-2 focus:ring-[#E85A9C]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E85A9C] text-white hover:bg-[#D14286] transition-colors shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bottom-Right Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#18181B] px-4 py-2.5 text-sm font-bold text-white shadow-xl border border-white/10 hover:bg-[#27272A] active:scale-[0.98] transition-all whitespace-nowrap"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E85A9C] text-white shrink-0">
          {isOpen ? <X className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
        </span>
        <span>{copy.widgetButton}</span>
        <span className="rounded-full bg-white/14 px-2 py-0.5 text-[10px] font-extrabold text-[#E85A9C]">
          AI
        </span>
      </button>
    </div>
  );
};
