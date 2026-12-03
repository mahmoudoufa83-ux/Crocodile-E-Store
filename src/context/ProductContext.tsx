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
  "crocodile-products-v1";

function readProductsCache(): Product[] {
  try {
    const raw = localStorage.getItem(
      PRODUCTS_CACHE_KEY
    );

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? (parsed as Product[])
      : [];
  } catch {
    return [];
  }
}

function writeProductsCache(
  products: Product[]
) {
  try {
    localStorage.setItem(
      PRODUCTS_CACHE_KEY,
      JSON.stringify(products)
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
  const cachedProducts =
    useState<Product[]>(() =>
      readProductsCache()
    )[0];

  const [products, setProducts] =
    useState<Product[]>(cachedProducts);

  const [loading, setLoading] =
    useState(cachedProducts.length === 0);

  const refreshProducts = useCallback(
    async () => {
      try {
        const data = await getProducts();

        setProducts(data);

        writeProductsCache(data);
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

          setProducts(retry);

          writeProductsCache(retry);
        } catch (retryError) {
          console.error(
            "Products retry failed",
            retryError
          );
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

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