import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { getProduct, products } from "@/content/products/products";
import { isBespokeProduct } from "@/content/products/types";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { jsonLd } from "@/lib/seo/json-ld";
import { buildMetadata, siteUrl } from "@/lib/seo/page-metadata";
import { productMetaDescription } from "@/lib/seo/product-description";

export function generateStaticParams() {
  return products.flatMap((product) => [
    { locale: "ru", slug: product.slug },
    { locale: "en", slug: product.slug },
    { locale: "it", slug: product.slug }
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return buildMetadata({
    locale,
    path: `/product/${product.slug}`,
    title: text(product.seoTitle, locale),
    description: productMetaDescription(product, locale),
    image: product.images[0]
  });
}

export default async function ProductPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = getProduct(slug);
  if (!product) notFound();
  const title = text(product.title, locale);
  const related = products.filter((item) => item.slug !== product.slug && item.categories.some((category) => product.categories.includes(category))).slice(0, 4);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: text(product.shortDescription, locale),
    image: product.images.filter((image) => !image.endsWith("/product-placeholder.svg")).map((image) => new URL(image, siteUrl).href),
    url: `${siteUrl}/${locale}/product/${product.slug}`,
    brand: { "@type": "Brand", name: "Flowers Boutique" },
    // Large pieces are quoted one by one, so search engines get no fixed price for them.
    ...(isBespokeProduct(product)
      ? {}
      : {
          offers: {
            "@type": "Offer",
            priceCurrency: "EUR",
            price: product.exactPrice,
            availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          }
        })
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <section className="pb-6 md:mx-auto md:grid md:w-[min(1480px,calc(100%-clamp(2rem,5vw,5rem)))] md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-start md:gap-14 md:py-12 lg:gap-20">
        <ProductGallery images={product.images} title={title} locale={locale} />
        <PurchasePanel product={product} locale={locale} />
      </section>
      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
        <h2 data-reveal="lines" className="section-title">{locale === "ru" ? "Похожие композиции" : locale === "it" ? "Composizioni correlate" : "Related arrangements"}</h2>
        <div data-reveal="stagger" className="product-grid product-grid-four mt-10">
          {related.map((item) => <ProductCard key={item.id} product={item} locale={locale} />)}
        </div>
        </div>
      </section>
    </>
  );
}
