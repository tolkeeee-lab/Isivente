"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShieldCheck,
  Truck,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Award,
  MessageCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { saveNewOrder } from "@/lib/ordersStorage";
import { usePagePresence } from "@/hooks/usePagePresence";
import { markLeadConverted, saveOrUpdateLead } from "@/lib/leadsStorage";
import { useUTM } from "@/lib/utm";
import { detectBeninCity } from "@/lib/cityUtils";
import UmeiStyleOrderSection, { BundleOption } from "@/components/features/UmeiStyleOrderSection";
import StickyMobileCtaBar from "@/components/features/StickyMobileCtaBar";
import ExitIntentModal from "@/components/features/ExitIntentModal";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/metaPixel";

const BUNDLES: BundleOption[] = [
  {
    id: "solo",
    name: "Modèle Classique 1 Porte Relevable™ (65 × 30 × 80 cm)",
    subtitle:
      "Armoire fermée 1 étage à porte relevable anti-poussière + porte-couteaux + bac éponge + support planche + crochets",
    price: 24900,
    originalPrice: 42000,
    savings: 17100,
    quantity: 1,
    popular: true,
  },
  {
    id: "double",
    name: "Modèle Double Armoire 2 Portes Relevables™ (Grande Capacité)",
    subtitle:
      "Double étage fermé (2 portes relevables anti-poussière pour séparer assiettes & bols) + tablette haute + porte-couteaux, bac éponge, support planche & crochets",
    price: 34950,
    originalPrice: 55000,
    savings: 20050,
    quantity: 1,
  },
];

const DOUBLE_CAROUSEL_IMAGES = [
  {
    src: "/images/egouttoir-cuisine/double-hero.jpg",
    alt: "Avant et Après avec le modèle Double Armoire à 2 portes relevables anti-poussière",
  },
  {
    src: "/images/egouttoir-cuisine/double-multifonction.jpg",
    alt: "Égouttoir Double Armoire multifonction : compartiments bols, assiettes, couteaux, éponges et planche",
  },
  {
    src: "/images/egouttoir-cuisine/double-design.jpg",
    alt: "Design élégant Double Armoire noir mat avec deux portes nervurées translucides",
  },
  {
    src: "/images/egouttoir-cuisine/double-gain-place.jpg",
    alt: "Double rangement fermé au-dessus de l'évier pour une cuisine ordonnée",
  },
  {
    src: "/images/egouttoir-cuisine/double-portes-protectrices.jpg",
    alt: "Deux portes relevables et transparentes protégeant toute la vaisselle de la poussière",
  },
];

// Règle stricte des 5 images ordonnées narrativement dans le carrousel Hero
const CAROUSEL_IMAGES = [
  {
    src: "/images/egouttoir-cuisine/hero-egouttoir-cuisine.jpg",
    alt: "Avant et Après : dites adieu au désordre autour de votre évier grâce à l'égouttoir-armoire",
  },
  {
    src: "/images/egouttoir-cuisine/armoire-porte-relevable.jpg",
    alt: "Égouttoir de cuisine avec armoire de rangement à porte relevable anti-poussière",
  },
  {
    src: "/images/egouttoir-cuisine/gain-de-place-evier.jpg",
    alt: "Exploitez l'espace au-dessus de votre évier et libérez votre plan de travail",
  },
  {
    src: "/images/egouttoir-cuisine/design-moderne-cuisine.jpg",
    alt: "Donnez une allure moderne à votre cuisine avec une finition noire haut de gamme",
  },
  {
    src: "/images/egouttoir-cuisine/protection-poussiere.jpg",
    alt: "Porte relevable et protectrice pour garder votre vaisselle propre et sans poussière",
  },
];

interface CustomerReview {
  name: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    name: "Clarisse T.",
    location: "Cotonou (Haie Vive)",
    rating: 5,
    date: "Achat vérifié",
    title: "Ma cuisine est méconnaissable, plus une seule assiette qui traîne",
    comment:
      "Mon plan de travail était toujours encombré après la vaisselle. Avec cet égouttoir au-dessus de l'évier, tout sèche proprement dans l'armoire fermée à l'abri de la poussière. Le montage m'a pris 15 minutes et l'acier est vraiment solide.",
    verified: true,
  },
  {
    name: "Estelle M.",
    location: "Abomey-Calavi (Tankpè)",
    rating: 5,
    date: "Achat vérifié",
    title: "La porte relevable protège vraiment de la poussière et des insectes",
    comment:
      "C'est le détail qui m'a convaincue : pouvoir refermer l'armoire sur les assiettes et les verres propres. En plus, les couteaux, les éponges et ma planche à découper ont enfin leur place. Livré le lendemain à Calavi.",
    verified: true,
  },
  {
    name: "Gisèle B.",
    location: "Cotonou (Cadjèhoun)",
    rating: 5,
    date: "Achat vérifié",
    title: "Très grande capacité, même les marmites tiennent au-dessus",
    comment:
      "Je pose mon cuiseur à riz et deux marmites sur l'étagère du haut sans que ça bouge d'un millimètre. Les ventouses sous les pieds stabilisent bien l'ensemble autour de l'évier. À 24 900 F, c'est un super investissement.",
    verified: true,
  },
  {
    name: "Prisca A.",
    location: "Porto-Novo (Djassin)",
    rating: 5,
    date: "Achat vérifié",
    title: "Livraison rapide et paiement après vérification du colis",
    comment:
      "Le livreur m'a laissé vérifier toutes les pièces et les accessoires avant de payer. Le rendu noir mat avec la porte nervurée donne un style très moderne à ma cuisine.",
    verified: true,
  },
];

const FAQS_DATA = [
  {
    q: "Quelles sont les dimensions exactes ? Est-ce compatible avec mon évier ?",
    a: "L'égouttoir mesure 65 cm de largeur, 30 cm de profondeur et 80 cm de hauteur totale, avec un dégagement de 49 cm sous l'armoire pour laisser passer librement votre robinet. Il convient à la grande majorité des éviers simples (jusqu'à 63 cm de large).",
  },
  {
    q: "Est-il difficile à monter ?",
    a: "Non, l'assemblage est très simple et rapide (environ 10 à 15 minutes). Toutes les vis, la clé de serrage et les accessoires (porte-couteaux, panier à éponges, support pour planche à découper et crochets) sont fournis dans le colis.",
  },
  {
    q: "Est-ce que la structure supporte du poids et résiste à l'eau ?",
    a: "Oui, le châssis est en acier carbone renforcé avec revêtement anti-rouille noir mat. Vous pouvez poser sans crainte vos assiettes, bols, bocaux et même un cuiseur à riz ou des marmites sur la tablette supérieure.",
  },
  {
    q: "Comment se passent la livraison et le paiement au Bénin ?",
    a: "La livraison est express (sous 24h à Cotonou, Abomey-Calavi et Porto-Novo). Vous vérifiez votre colis à l'arrivée devant le livreur, puis vous réglez les 24 900 FCFA en espèces uniquement à la réception.",
  },
];

export default function EgouttoirCuisineLanding({
  slug = "egouttoir-cuisine",
}: {
  slug?: string;
}) {
  const router = useRouter();
  const { recordInteraction } = usePagePresence(slug);
  const utm = useUTM();

  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<BundleOption>(BUNDLES[0]);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [doubleImgIndex, setDoubleImgIndex] = useState(0);
  const [isDoubleHovered, setIsDoubleHovered] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerPhone2, setCustomerPhone2] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const orderSectionRef = useRef<HTMLDivElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoContainerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadVideo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleVideoSound = () => {
    const nextMuted = !isVideoMuted;
    setIsVideoMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  // Pilier 3 : Défilement automatique du carrousel avec pause au survol
  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHeroHovered]);

  useEffect(() => {
    if (isDoubleHovered) return;
    const interval = setInterval(() => {
      setDoubleImgIndex((prev) => (prev + 1) % DOUBLE_CAROUSEL_IMAGES.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [isDoubleHovered]);

  // Pilier 9 : Capture silencieuse du prospect dès 8 chiffres
  useEffect(() => {
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length >= 8) {
      const cityDetect = detectBeninCity(city, address, customerName);
      saveOrUpdateLead({
        customer_name: customerName,
        customer_phone: cleanPhone,
        customer_phone2: customerPhone2,
        city: cityDetect.detectedCity,
        address: address,
        product_slug: slug,
        product_title:
          "Égouttoir de Cuisine Multi-Rangements™ - Armoire Porte Relevable",
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
      });
    }
  }, [customerPhone, customerName, customerPhone2, city, address, selectedBundle, slug]);

  // Pilier 6 : Pixel ViewContent
  useEffect(() => {
    trackViewContent({
      content_name: "Égouttoir de Cuisine Multi-Rangements™",
      content_category: "Maison & Cuisine",
      content_ids: [slug, "egouttoir-cuisine-armoire"],
      value: selectedBundle.price,
      currency: "XOF",
    });
  }, [selectedBundle, slug]);

  const scrollToOrder = () => {
    recordInteraction();
    trackAddToCart({
      content_name: "Égouttoir de Cuisine Multi-Rangements™",
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
    });
    if (orderSectionRef.current) {
      orderSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setOrderError("Veuillez renseigner votre nom, votre numéro et votre quartier.");
      return;
    }

    setIsSubmitting(true);
    setOrderError("");
    recordInteraction();

    const cityDetect = detectBeninCity(city, address, customerName);

    trackInitiateCheckout({
      content_name: selectedBundle.name,
      content_ids: [slug, selectedBundle.id || "solo"],
      value: selectedBundle.price,
      currency: "XOF",
      num_items: selectedBundle.quantity || 1,
    });

    try {
      const order = await saveNewOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_phone2: customerPhone2.trim() || undefined,
        city: cityDetect.detectedCity,
        address: address.trim(),
        product_title:
          "Égouttoir de Cuisine Multi-Rangements™ - Armoire Porte Relevable",
        product_slug: slug,
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
        quantity: selectedBundle.quantity || 1,
        utm_source: utm?.utm_source || undefined,
        utm_medium: utm?.utm_medium || undefined,
        utm_campaign: utm?.utm_campaign || undefined,
      });

      markLeadConverted(customerPhone.trim(), slug);

      const successUrl = `/p/${slug}/success?order=${encodeURIComponent(
        order.order_number || ""
      )}&name=${encodeURIComponent(customerName.trim())}&phone=${encodeURIComponent(
        customerPhone.trim()
      )}&total=${selectedBundle.price}`;
      router.push(successUrl);
    } catch (err: any) {
      console.error("Erreur commande :", err);
      setOrderError(
        err.message || "Une erreur est survenue lors de l'enregistrement de votre commande."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-900 font-sans antialiased selection:bg-amber-100 selection:text-amber-950">
      {/* ── 1. BANDEAU TOP BAR CLAIR ÉPURÉ ── */}
      <aside
        aria-label="Annonce livraison"
        className="bg-amber-50/90 border-b border-amber-200/70 py-2 px-3 text-center text-xs font-semibold text-amber-950 flex items-center justify-center gap-2"
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>
          Livraison Express 24h à Cotonou, Calavi & Porto-Novo •{" "}
          <strong>Paiement en espèces à la livraison</strong>
        </span>
      </aside>

      {/* ── 2. HEADER NAVIGATION FOND CLAIR ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-tight text-slate-950 uppercase">
              ISI<span className="text-amber-700">VENTE</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 border-l border-slate-200 pl-2">
              Organisation & Cuisine Moderne
            </span>
          </div>

          <button
            onClick={scrollToOrder}
            className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-full shadow-sm hover:shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Commander</span>
            <span className="opacity-90 font-normal">
              ({selectedBundle.price.toLocaleString("fr-FR")} F)
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── 3. CONTENEUR PRINCIPAL ── */}
      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* ── 4. EN-TÊTE TITRE & ACCROCHE ── */}
        <section className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-700 stroke-[1.75]" />
            <span>Armoire Porte Relevable • Dimensions 65 × 30 × 80 cm</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Égouttoir de Cuisine Multi-Rangements™
            <span className="block text-amber-700 text-xl sm:text-3xl mt-1">
              Libérez Votre Évier et Protégez Votre Vaisselle de la Poussière
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Transformez le dessus de votre évier en véritable station de rangement hygiénique grâce à
            son <strong>armoire fermée à porte relevable</strong> et ses supports intégrés pour
            couteaux, éponges, ustensiles et planche à découper.
          </p>
        </section>

        {/* ── 5. CARROUSEL D'IMAGES AUTO-DÉFILANT (5 IMAGES MAX, PILIER 3 & 8) ── */}
        <section
          className="relative bg-white rounded-3xl p-2 sm:p-3 border border-slate-200/80 shadow-sm overflow-hidden"
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
        >
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50">
            <Image
              src={CAROUSEL_IMAGES[activeImgIndex].src}
              alt={CAROUSEL_IMAGES[activeImgIndex].alt}
              fill
              priority={activeImgIndex === 0}
              fetchPriority={activeImgIndex === 0 ? "high" : "auto"}
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover transition-opacity duration-500"
            />

            <button
              onClick={() =>
                setActiveImgIndex((prev) => (prev === 0 ? CAROUSEL_IMAGES.length - 1 : prev - 1))
              }
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-xs">
              {CAROUSEL_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImgIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === activeImgIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                  }`}
                  aria-label={`Aller à la vue ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-2 pt-2 border-t border-slate-100">
            {CAROUSEL_IMAGES.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImgIndex(i)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  i === activeImgIndex
                    ? "border-amber-700 ring-2 ring-amber-700/20"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={img.src} alt="" fill loading="lazy" sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </section>

        {/* ── 6. TROIS BADGES DE RÉASSURANCE (PILIER 2) ── */}
        <section className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Truck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Livraison Express</div>
            <div className="text-[10px] text-slate-500">Sous 24h à Cotonou/Calavi</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Paiement Réception</div>
            <div className="text-[10px] text-slate-500">Vérifiez avant de payer</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <Award className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Acier Anti-Rouille</div>
            <div className="text-[10px] text-slate-500">Kit complet 5 accessoires</div>
          </div>
        </section>

        {/* ── 7. FORMULAIRE DE COMMANDE (COD) - IMMÉDIATEMENT APRÈS (PILIER 2) ── */}
        <div ref={orderSectionRef} id="commander" className="scroll-mt-20">
          {orderError && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium text-center">
              {orderError}
            </div>
          )}
          <UmeiStyleOrderSection
            productSlug={slug}
            productTitle="Égouttoir de Cuisine Multi-Rangements™ - Armoire Porte Relevable"
            productImage={
              selectedBundle.id === "double"
                ? "/images/egouttoir-cuisine/double-hero.jpg"
                : "/images/egouttoir-cuisine/hero-egouttoir-cuisine.jpg"
            }
            bundles={BUNDLES}
            selectedBundle={selectedBundle}
            onSelectBundle={(b) => setSelectedBundle(b)}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerPhone2={customerPhone2}
            setCustomerPhone2={setCustomerPhone2}
            city={city}
            setCity={setCity}
            address={address}
            setAddress={setAddress}
            accentColor="#B45309"
            onSubmit={handleOrderSubmit}
            isSubmitting={isSubmitting}
          />
          <div className="mt-3 text-center space-y-1.5">
            <p className="text-[11px] font-medium text-slate-500">
              Vous préférez commander ou poser une question directement ?
            </p>
            <a
              href={`https://wa.me/2290192901817?text=${encodeURIComponent(
                "Bonjour Isivente ! Je souhaite commander l'Égouttoir de Cuisine Multi-Rangements avec armoire porte relevable (65 x 30 x 80 cm) à 24 900 FCFA (paiement à la livraison)."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                recordInteraction();
                trackAddToCart({
                  content_name: selectedBundle.name,
                  content_ids: [slug],
                  value: selectedBundle.price,
                  currency: "XOF",
                });
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803d] text-white font-semibold text-sm shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[2]" />
              <span>Commander par WhatsApp (1 clic)</span>
            </a>
          </div>
        </div>

        {/* ── 8. GRILLE DES 4 BÉNÉFICES MAJEURS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              Organisation & Hygiène
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Cet Égouttoir Change Votre Quotidien en Cuisine
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Conçu pour exploiter la hauteur perdue au-dessus de votre évier tout en gardant vos
              assiettes à l&apos;abri de la poussière.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  01
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Armoire Fermée à Porte Relevable
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Protège efficacement vos assiettes, bols et verres contre la poussière, les éclaboussures
                et les insectes grâce à sa façade translucide nervurée qui se relève en un geste.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  02
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Plan de Travail 100 % Libéré
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                S&apos;installe directement au-dessus de l&apos;évier (dégagement 49 cm sous meuble) :
                l&apos;eau s&apos;écoule dans le bac sans jamais mouiller ni encombrer votre comptoir.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  03
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Structure Ultra-Robuste Multi-Usage
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Châssis en acier carbone épaissi avec pieds à ventouses antidérapantes. Supporte sans
                fléchir bocaux, casseroles et même vos bidons d&apos;eau ou cuiseur sur le dessus.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  04
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Tous les Accessoires Inclus
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Livré complet avec porte-couteaux sécurisé, panier pour liquide vaisselle et éponges,
                support latéral pour planche à découper, porte-couverts et crochets pour louches.
              </p>
            </div>
          </div>
        </section>

        {/* ── 9. DÉMONSTRATION VIDÉO AUTOPLAY (LAZY-MOUNT ULTRA-RAPIDE) ── */}
        <section
          ref={videoContainerRef}
          className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4"
        >
          <div className="text-center space-y-1.5">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              Démonstration Réelle
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Voyez l&apos;Égouttoir-Armoire en Conditions Réelles
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Installation au-dessus de l&apos;évier, grande capacité et porte relevable anti-poussière.
            </p>
          </div>

          <div className="relative mx-auto max-w-sm aspect-9/16 rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 shadow-md">
            {shouldLoadVideo ? (
              <video
                ref={videoRef}
                src="/videos/egouttoir-cuisine-demo.mp4"
                poster="/images/egouttoir-cuisine/video-poster.jpg"
                autoPlay
                muted={isVideoMuted}
                playsInline
                loop
                controls
                preload="metadata"
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src="/images/egouttoir-cuisine/video-poster.jpg"
                alt="Aperçu vidéo Égouttoir de Cuisine Multi-Rangements"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 90vw, 384px"
                className="object-cover"
              />
            )}

            {shouldLoadVideo && (
              <button
                type="button"
                onClick={toggleVideoSound}
                aria-label={isVideoMuted ? "Activer le son" : "Couper le son"}
                className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-bold backdrop-blur-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                {isVideoMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-amber-300" />
                    <span>Activer le son</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Son activé</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="text-center">
            <button
              onClick={scrollToOrder}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Commander ({selectedBundle.price.toLocaleString("fr-FR")} FCFA)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ── 9B. DIMENSIONS EXACTES & PREUVE DE ROBUSTESSE (VISUELS COMPLEMENTAIRES) ── */}
        <section className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
          <div className="text-center space-y-1.5">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              Dimensions & Capacité Réelle
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pensé Pour S&apos;adapter à Votre Évier et Supporter du Lourd
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
              <Image
                src="/images/egouttoir-cuisine/dimensions-egouttoir.jpg"
                alt="Dimensions complètes de l'égouttoir de cuisine : largeur 65 cm, profondeur 30 cm, hauteur totale 80 cm"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
              <Image
                src="/images/egouttoir-cuisine/test-robustesse-charge.jpg"
                alt="Test de charge grande capacité : structure acier carbone supportant bouteilles et bidons lourds"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="relative aspect-square w-full max-w-xl mx-auto rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <Image
              src="/images/egouttoir-cuisine/multi-usage-et-porte.jpg"
              alt="Étagère de cuisine multi-usage avec porte relevable et rangements latéraux"
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
          </div>

          <div className="text-center">
            <button
              onClick={scrollToOrder}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Commander ({selectedBundle.price.toLocaleString("fr-FR")} FCFA)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ── 9C. OPTION GRANDE CAPACITÉ : MODÈLE DOUBLE ARMOIRE (2 PORTES RELEVABLES - 34 950 F) ── */}
        <section
          className="bg-white rounded-3xl p-4 sm:p-6 border border-amber-200/80 shadow-sm space-y-5"
          onMouseEnter={() => setIsDoubleHovered(true)}
          onMouseLeave={() => setIsDoubleHovered(false)}
        >
          <div className="text-center space-y-1.5">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-100/80 px-3 py-1 rounded-full border border-amber-300/70">
              Option Grande Capacité • 2 Étages Fermés
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Besoin d&apos;Encore Plus d&apos;Espace ? Découvrez le Modèle Double Armoire (34 950 FCFA)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              2 compartiments séparés avec <strong>2 portes relevables anti-poussière</strong> pour
              ranger d&apos;un côté vos bols et tasses, et de l&apos;autre toutes vos assiettes.
            </p>
          </div>

          <div className="relative aspect-square w-full max-w-xl mx-auto rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <Image
              src={DOUBLE_CAROUSEL_IMAGES[doubleImgIndex].src}
              alt={DOUBLE_CAROUSEL_IMAGES[doubleImgIndex].alt}
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover transition-opacity duration-500"
            />
            <button
              type="button"
              onClick={() =>
                setDoubleImgIndex((prev) =>
                  prev === 0 ? DOUBLE_CAROUSEL_IMAGES.length - 1 : prev - 1
                )
              }
              aria-label="Vue Double Armoire précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setDoubleImgIndex((prev) => (prev + 1) % DOUBLE_CAROUSEL_IMAGES.length)
              }
              aria-label="Vue Double Armoire suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2 max-w-xl mx-auto">
            {DOUBLE_CAROUSEL_IMAGES.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setDoubleImgIndex(i)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  i === doubleImgIndex
                    ? "border-amber-700 ring-2 ring-amber-700/20"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={img.src} alt="" fill loading="lazy" sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setSelectedBundle(BUNDLES[1]);
                recordInteraction();
                trackAddToCart({
                  content_name: BUNDLES[1].name,
                  content_ids: [slug, "double"],
                  value: BUNDLES[1].price,
                  currency: "XOF",
                });
                if (orderSectionRef.current) {
                  orderSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Choisir le Modèle Double Armoire (34 950 FCFA)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ── 10. BÉNÉFICES COMPARATIFS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Choisir l&apos;Égouttoir-Armoire Isivente ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Comparez la protection, l&apos;espace gagné et la solidité face aux égouttoirs ouverts
              classiques.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2 sm:px-4 font-semibold">Critère</th>
                  <th className="py-3 px-2 sm:px-4 font-bold text-amber-800 bg-amber-50/70 rounded-t-xl">
                    Égouttoir-Armoire Isivente
                  </th>
                  <th className="py-3 px-2 sm:px-4 font-semibold text-slate-400">
                    Égouttoir Ouvert Classique
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Protection poussière</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    Armoire fermée à porte relevable
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Vaisselle exposée à l&apos;air libre
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Place sur le comptoir</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    0 cm perdu (posé au-dessus de l&apos;évier)
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Encombre tout le plan de travail
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Rangement dessus</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    Tablette haute pour marmites & bocaux
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Aucun espace supplémentaire
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Accessoires fournis</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    Porte-couteaux, bac éponge, support planche, crochets
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Simple bac plastique basique
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 11. BANNIÈRE PROMOTIONNELLE & RAPPEL PRIX ── */}
        <section className="bg-gradient-to-br from-amber-700 to-slate-900 rounded-3xl p-6 sm:p-10 text-white text-center space-y-5 shadow-lg">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-amber-100 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            Offre Spéciale Cuisine Organisée au Bénin
          </span>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Offrez à Votre Cuisine un Rangement Propre et Moderne
          </h2>

          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            Coffret complet avec armoire porte relevable (65 × 30 × 80 cm) et tous ses accessoires
            de rangement pour seulement <strong>24 900 FCFA</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="text-2xl sm:text-3xl font-black text-amber-300">
              24 900 FCFA{" "}
              <span className="text-sm font-normal text-white/60 line-through">
                42 000 FCFA
              </span>
            </div>

            <button
              onClick={scrollToOrder}
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-amber-800 hover:bg-amber-50 text-sm font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Commander Maintenant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-slate-300 pt-1">
            Paiement en espèces à la livraison • Vérification du colis devant le livreur
          </div>
        </section>

        {/* ── 12. AVIS CLIENTS VÉRIFIÉS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Avis de Nos Clientes au Bénin (4.9 / 5)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Retours authentiques de clientes livrées à Cotonou, Abomey-Calavi et Porto-Novo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CUSTOMER_REVIEWS.map((rev, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{rev.name}</div>
                    <div className="text-[11px] text-slate-500">{rev.location}</div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {rev.date}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, j) => (
                    <Star key={j} className="w-3 h-3 fill-amber-400" />
                  ))}
                </div>
                <div className="text-xs font-bold text-slate-900">{rev.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 13. FAQ INTERACTIVE ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">Questions Fréquentes</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Tout ce que vous devez savoir avant de commander votre Égouttoir de Cuisine
              Multi-Rangements™.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS_DATA.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/70 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-3 bg-white hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-amber-700" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-0 text-xs sm:text-sm text-slate-600 bg-white leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ── 14. FOOTER OFFICIEL ── */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 space-y-2">
        <div className="font-bold text-slate-900 uppercase tracking-wider">
          ISIVENTE BÉNIN • SERVICE CLIENT OFFICIEL
        </div>
        <p>© {new Date().getFullYear()} Isivente. Tous droits réservés.</p>
        <p className="text-[11px] text-slate-400">
          Livraison rapide & sécurisée à Cotonou, Abomey-Calavi, Porto-Novo et partout au Bénin.
        </p>
      </footer>

      {/* ── 15. BARRE MOBILE STICKY CTA ── */}
      <StickyMobileCtaBar
        price={selectedBundle.price}
        targetSectionId="commander"
        accentColor="#B45309"
        buttonText="Commander"
      />

      {/* ── 16. FILET D'ABANDON WHATSAPP (PILIER 7) ── */}
      <ExitIntentModal slug={slug} />
    </div>
  );
}
