import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebase";
import {
  restGetDocument,
  withTimeout,
} from "../services/firestoreRest";
import { useLanguage } from "./LanguageContext";
import { translations } from "../translations";

/*
 * =========================
 * SHIPPING RATES
 * =========================
 */

export type ShippingRates = {
  Cairo: number;
  Giza: number;
  Alexandria: number;
  Qalyubia: number;
  Dakahlia: number;
  Sharqia: number;
  Gharbia: number;
  Monufia: number;
  Beheira: number;
  KafrElSheikh: number;
  Damietta: number;
  PortSaid: number;
  Ismailia: number;
  Suez: number;
  NorthSinai: number;
  SouthSinai: number;
  Fayoum: number;
  BeniSuef: number;
  Minya: number;
  Assiut: number;
  Sohag: number;
  Qena: number;
  Luxor: number;
  Aswan: number;
  RedSea: number;
  NewValley: number;
  Matrouh: number;
};

/*
 * =========================
 * STORE SETTINGS
 * =========================
 */

export type StoreSettings = {
  storeName: string;

  adminName: string;

  adminEmail: string;

  logo: string;

  phone: string;

  whatsapp: string;

  address: string;

  facebook: string;

  instagram: string;

  /*
   * Shipping prices according
   * to governorate.
   */

  shippingRates: ShippingRates;

  /*
   * Return / exchange policy.
   */

  returnPolicy: string;

  /*
   * Shipping policy.
   */

  shippingPolicy: string;

  /*
   * Terms and conditions.
   */

  termsAndConditions: string;

  /*
   * Privacy policy.
   */

  privacyPolicy: string;
};

/*
 * =========================
 * CONTEXT TYPE
 * =========================
 */

type StoreContextType = {
  settings: StoreSettings;

  loading: boolean;

  updateSettings: (
    data: StoreSettings
  ) => Promise<void>;
};

/*
 * =========================
 * DEFAULT SHIPPING RATES
 * =========================
 *
 * You can change these prices
 * later directly from Admin Settings.
 */

const defaultShippingRates: ShippingRates = {
  Cairo: 50,

  Giza: 130,

  Alexandria: 130,

  Qalyubia: 130,

  Dakahlia: 130,

  Sharqia: 130,

  Gharbia: 130,

  Monufia: 130,

  Beheira: 130,

  KafrElSheikh: 130,

  Damietta: 130,

  PortSaid: 130,

  Ismailia: 130,

  Suez: 130,

  NorthSinai: 130,

  SouthSinai: 130,

  Fayoum: 130,

  BeniSuef: 130,

  Minya: 130,

  Assiut: 130,

  Sohag: 130,

  Qena: 130,

  Luxor: 130,

  Aswan: 130,

  RedSea: 130,

  NewValley: 130,

  Matrouh: 130,
};

/*
 * =========================
 * DEFAULT SETTINGS
 * =========================
 */

const defaultSettings: StoreSettings = {
  storeName:
    "Crocodile Print Solutions",

  adminName:
    "Administrator",

  adminEmail:
    "",

  logo:
    "",

  phone:
    "",

  whatsapp:
    "",

  address:
    "",

  facebook:
    "",

  instagram:
    "",

  shippingRates:
    defaultShippingRates,

  returnPolicy:
    "Returns and exchanges are accepted according to our store return policy. Products must be returned in their original condition.",

  shippingPolicy:
    "سياسة الشحن\n" +
    "- بنشحن لكل محافظات مصر.\n" +
    "- مصاريف الشحن بتحسب حسب محافظتك وبتظهرلك بوضوح قبل ما تكمل الطلب، ومفيش أي رسوم مخفية.\n" +
    "- القاهرة: 50 جنيه. الجيزة وباقي المحافظات: 130 جنيه.\n" +
    "- الدفع عند الاستلام في المحافظات: بيضيف 130 جنيه رسوم تحصيل بتاخدها شركة الشحن فوق تكلفة الشحن، وبتظهرلك في ملخص الطلب قبل التأكيد. الدفع بإنستا باي من غير رسوم تحصيل.\n" +
    "- مدة التوصيل من يوم لـ 3 أيام عمل حسب المحافظة.\n" +
    "- للمحلات والشركات: متاح أسعار جملة وشحن للكميات، وفاتورة إلكترونية ضريبية متاحة لو حضرتك محتاجها. كلمنا واتساب على 01025864809.",

  termsAndConditions:
    "By placing an order, the customer agrees to the store's terms and conditions.",

  privacyPolicy:
    "1. اللي بنجمعه: الاسم، رقم الموبايل، العنوان، الإيميل لو كتبته، وتفاصيل الطلب.\n" +
    "2. بنستخدمها لتأكيد الطلب والشحن والمتابعة والدعم فقط.\n" +
    "3. مش بنبيع أو نأجّر بياناتك لأي طرف تالت. بنشاركها بس مع شركة الشحن اللي بتوصلك الطلب.\n" +
    "4. الدفع كاش عند الاستلام أو تحويل إنستاباي، ومش بنحتفظ بأي بيانات كروت.\n" +
    "5. الموقع بيستخدم تخزين المتصفح لتشغيل السلة والتفضيلات.\n" +
    "6. تقدر تطلب حذف بياناتك في أي وقت على واتساب 01025864809.\n" +
    "7. أي تحديث للسياسة بننشره على الصفحة دي.",
};

/*
 * =========================
 * CONTEXT
 * =========================
 */

const StoreContext =
  createContext<StoreContextType | null>(
    null
  );

/*
 * =========================
 * PROVIDER
 * =========================
 */

/*
 * =========================
 * SETTINGS CACHE
 * =========================
 *
 * بنحفظ آخر نسخة من الإعدادات في
 * المتصفح، عشان الزائر لما يرجع
 * الموقع يفتح على طول من غير ما
 * يستنى قراءة قاعدة البيانات.
 */

const SETTINGS_CACHE_KEY =
  "crocodile-settings-v1";

function readSettingsCache():
  StoreSettings | null {
  try {
    const raw = localStorage.getItem(
      SETTINGS_CACHE_KEY
    );

    if (!raw) return null;

    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object"
    ) {
      return null;
    }

    return {
      ...defaultSettings,
      ...parsed,

      shippingRates: {
        ...defaultShippingRates,
        ...(parsed.shippingRates ?? {}),
      },
    };
  } catch {
    return null;
  }
}

function writeSettingsCache(
  settings: StoreSettings
) {
  try {
    localStorage.setItem(
      SETTINGS_CACHE_KEY,
      JSON.stringify(settings)
    );
  } catch {
    /* التخزين مش متاح - مش مشكلة */
  }
}

export function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language } = useLanguage();
  const t = translations[language];
  const [cachedSettings] =
    useState<StoreSettings | null>(
      () => readSettingsCache()
    );

  const [settings, setSettings] =
    useState<StoreSettings>(
      cachedSettings ?? defaultSettings
    );

  const [loading, setLoading] =
    useState(!cachedSettings);

  /*
   * =========================
   * LOAD SETTINGS
   * =========================
   */

  useEffect(() => {
    async function loadSettings() {
      try {
        const ref = doc(
          db,
          "settings",
          "site"
        );

        const snapshot =
          await withTimeout(
            getDoc(ref),
            7000
          );

        if (snapshot.exists()) {
          const data =
            snapshot.data();

          /*
           * Merge the existing
           * Firestore settings with
           * the new defaults.
           *
           * This prevents old settings
           * documents from breaking
           * after adding new fields.
           */

          const loadedSettings: StoreSettings =
            {
              ...defaultSettings,

              ...data,

              shippingRates: {
                ...defaultShippingRates,

                ...(data.shippingRates ??
                  {}),
              },
            };

          setSettings(
            loadedSettings
          );

          writeSettingsCache(
            loadedSettings
          );
        } else {
          /*
           * First time settings
           * document is created.
           */

          await setDoc(
            ref,
            defaultSettings
          );

          setSettings(
            defaultSettings
          );
        }
      } catch (error) {
        console.error(
          "Firestore Error:",
          error
        );

        /*
         * قناة Firestore المباشرة فشلت،
         * فبنجرب نقرأ الإعدادات من
         * واجهة REST قبل ما نرجع
         * للإعدادات الافتراضية.
         */

        try {
          const restData =
            await restGetDocument(
              "settings/site"
            );

          if (restData) {
            const loadedSettings: StoreSettings =
              {
                ...defaultSettings,
                ...(restData as Partial<StoreSettings>),

                shippingRates: {
                  ...defaultShippingRates,
                  ...((restData.shippingRates as
                    | Partial<ShippingRates>
                    | undefined) ?? {}),
                },
              };

            setSettings(loadedSettings);

            writeSettingsCache(
              loadedSettings
            );

            return;
          }
        } catch (restError) {
          console.error(
            "Settings REST fallback failed:",
            restError
          );
        }

        setSettings(
          defaultSettings
        );
      } finally {
        setLoading(false);
      }
    }

    loadSettings();

    /*
     * لو قراءة الإعدادات اتأخرت أكتر
     * من 6 ثواني، بنفتح الموقع
     * بالإعدادات المتاحة بدل ما
     * الزائر يفضل على شاشة التحميل.
     */

    const timeout = window.setTimeout(
      () => setLoading(false),
      6000
    );

    return () =>
      window.clearTimeout(timeout);
  }, []);

  /*
   * =========================
   * UPDATE SETTINGS
   * =========================
   */

  async function updateSettings(
    data: StoreSettings
  ) {
    try {
      await setDoc(
        doc(
          db,
          "settings",
          "site"
        ),
        data
      );

      setSettings(data);

      writeSettingsCache(data);
    } catch (error) {
      console.error(
        "Save Error:",
        error
      );

      throw error;
    }
  }

  /*
   * =========================
   * PROVIDER
   * =========================
   */

  return (
    <StoreContext.Provider
      value={{
        settings,

        loading,

        updateSettings,
      }}
    >
      {loading ? (
        <div
          style={{
            width: "100%",
            height: "100vh",

            display: "flex",

            flexDirection:
              "column",

            justifyContent:
              "center",

            alignItems:
              "center",

            background:
              "#ffffff",

            gap: "20px",
          }}
        >
          <div
            style={{
              width: "60px",

              height: "60px",

              border:
                "5px solid #e5e7eb",

              borderTop:
                "5px solid #15803d",

              borderRadius:
                "50%",

              animation:
                "spin 1s linear infinite",
            }}
          />

          <h2
            style={{
              color:
                "#15803d",

              margin: 0,

              fontSize:
                "22px",

              fontWeight: 700,
            }}
          >
            {t.common.loading}
          </h2>

          <style>
            {`
              @keyframes spin {
                from {
                  transform: rotate(0deg);
                }

                to {
                  transform: rotate(360deg);
                }
              }
            `}
          </style>
        </div>
      ) : (
        children
      )}
    </StoreContext.Provider>
  );
}

/*
 * =========================
 * HOOK
 * =========================
 */

export function useStore() {
  const context =
    useContext(
      StoreContext
    );

  if (!context) {
    throw new Error(
      "useStore must be used inside StoreProvider"
    );
  }

  return context;
}