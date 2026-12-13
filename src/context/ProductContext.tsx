import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import type { ReactNode } from "react";
import type { Product } from "../types/Product";

export type { Product };

import {
  getProducts,
  addProduct as addProductService,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService,
} from "../services/productService";

type ProductContextType = {
  products: Product[];
  loading: boolean;

  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string | number) => Promise<void>;

  refreshProducts: () => Promise<void>;

  /* الكتالوج مش متاح دلوقتي (الـ API وقع) */
  catalogError: boolean;
};

const ProductContext =
  createContext<ProductContextType | null>(null);

/*
 * =========================
 * PRODUCTS CACHE
 * =========================
 *
 * آخر نسخة من المنتجات بتتحفظ في
 * المتصفح، فالزائر بيرجع يلاقي
 * المنتجات على طول، والنسخة
 * الجديدة بتوصل في الخلفية.
 */

const PRODUCTS_CACHE_KEY =
  "crocodile-products-v2";

const LEGACY_CACHE_KEY =
  "crocodile-products-v1";

/*
 * الكتالوج بيتقرأ من Firestore بعدد
 * قراءات محدود في اليوم. لو كل زائر
 * قرأه في كل صفحة الحصة بتخلص والموقع
 * بيبقى فاضي. عشان كده بنستخدم النسخة
 * المحفوظة لمدة قصيرة قبل ما نطلب من
 * الشبكة تاني.
 */
/*
 * التعديلات من اللوحة بقت توصل
 * للكتالوج في ثواني، فالنسخة
 * المحفوظة في المتصفح عمرها دقيقة
 * بدل ٥، عشان السعر الجديد ما
 * يفضلش قديم عند الزائر.
 */
const CACHE_MAX_AGE = 60 * 1000;

type ProductsCache = {
  at: number;
  items: Product[];
};

function readProductsCache(): ProductsCache {
  try {
    const raw = localStorage.getItem(
      PRODUCTS_CACHE_KEY
    );

    if (raw) {
      const parsed = JSON.parse(raw) as {
        at?: number;
        items?: Product[];
      };

      if (Array.isArray(parsed.items)) {
        return {
          at: Number(parsed.at) || 0,
          items: parsed.items,
        };
      }
    }

    /*
     * نسخة قديمة من غير وقت: بنستخدمها
     * كبيانات بس ومش بنعتبرها جديدة.
     */
    const legacy = localStorage.getItem(
      LEGACY_CACHE_KEY
    );

    if (!legacy) return { at: 0, items: [] };

    const parsed = JSON.parse(legacy);

    return {
      at: 0,
      items: Array.isArray(parsed)
        ? (parsed as Product[])
        : [],
    };
  } catch {
    return { at: 0, items: [] };
  }
}

function writeProductsCache(
  products: Product[]
) {
  /*
   * عمرنا ما بنكتب قايمة فاضية فوق
   * كتالوج موجود: الفاضي معناه إن
   * القراءة فشلت، مش إن المنتجات
   * اتشالت.
   */
  if (!products.length) return;

  try {
    localStorage.setItem(
      PRODUCTS_CACHE_KEY,
      JSON.stringify({
        at: Date.now(),
        items: products,
      })
    );
  } catch {
    /* التخزين مش متاح - مش مشكلة */
  }
}

export function ProductProvider({
  children,
}: {
  children: ReactNode;
}) {
  const initialCache = useState<ProductsCache>(
    () => readProductsCache()
  )[0];

  const [products, setProducts] =
    useState<Product[]>(initialCache.items);

  const [loading, setLoading] = useState(
    initialCache.items.length === 0
  );

  const [catalogError, setCatalogError] =
    useState(false);

  const refreshProducts = useCallback(
    async () => {
      try {
        const data = await getProducts();

        if (data.length) {
          setProducts(data);

          writeProductsCache(data);

          setCatalogError(false);
        }
      } catch (error) {
        console.error(
          "Failed to load products",
          error
        );

        /*
         * محاولة تانية بعد ثانيتين لو
         * أول قراءة فشلت (شبكة بطيئة).
         */

        try {
          await new Promise((resolve) =>
            window.setTimeout(resolve, 2000)
          );

          const retry = await getProducts();

          if (retry.length) {
            setProducts(retry);

            writeProductsCache(retry);

            setCatalogError(false);
          }
        } catch (retryError) {
          console.error(
            "Products retry failed",
            retryError
          );

          setCatalogError(true);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    /*
     * لو عندنا نسخة حديثة، منطلبش من
     * الشبكة خالص.
     */
    const fresh =
      initialCache.items.length > 0 &&
      Date.now() - initialCache.at <
        CACHE_MAX_AGE;

    if (fresh) {
      setLoading(false);
      return;
    }

    refreshProducts();
  }, [refreshProducts, initialCache]);

  const addProduct = async (
    product: Product
  ): Promise<void> => {
    try {
      await addProductService(product);

      await refreshProducts();
    } catch (error) {
      console.error(
        "Failed to add product",
        error
      );
      throw error;
    }
  };

  const updateProduct = async (
    product: Product
  ): Promise<void> => {
    try {
      await updateProductService(product);

      await refreshProducts();
    } catch (error) {
      console.error(
        "Failed to update product",
        error
      );
      throw error;
    }
  };

  const deleteProduct = async (
    id: string | number
  ): Promise<void> => {
    try {
      await deleteProductService(id);

      await refreshProducts();
    } catch (error) {
      console.error(
        "Failed to delete product",
        error
      );
      throw error;
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        addProduct,
        updateProduct,
        deleteProduct,
        refreshProducts,
        catalogError,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context =
    useContext(ProductContext);

  if (!context) {
    throw new Error(
      "useProducts must be used inside ProductProvider"
    );
  }

  return context;
}