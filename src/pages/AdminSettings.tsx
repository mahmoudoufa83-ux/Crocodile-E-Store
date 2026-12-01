import { useState, useEffect } from "react";

import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase";

import { useStore } from "../context/StoreContext";
import { useTheme } from "../context/ThemeContext";

import { uploadImage } from "../services/cloudinary";

import "../styles/AdminProducts.css";

function AdminSettings() {
  const {
    settings,
    loading,
    updateSettings,
  } = useStore();

  const {
    theme,
    updateTheme,
  } = useTheme();

  const [storeForm, setStoreForm] =
    useState(settings);

  const [themeForm, setThemeForm] =
    useState(theme);

  const [saving, setSaving] =
    useState(false);

  type Coupon = {
    code: string;
    type: string;
    value: number;
    active: boolean;
    maxUses?: number;
    uses?: number;
    minOrder?: number;
  };

  const [coupons, setCoupons] =
    useState<Coupon[]>([]);

  const [couponForm, setCouponForm] =
    useState({
      code: "",
      type: "percent",
      value: "",
      maxUses: "1",
      minOrder: "1500",
    });

  const [couponSaving, setCouponSaving] =
    useState(false);

  useEffect(() => {
    async function loadCoupons() {
      try {
        const snap = await getDocs(
          collection(db, "coupons")
        );

        setCoupons(
          snap.docs.map((d) => ({
            code: d.id,
            ...(d.data() as {
              type: string;
              value: number;
              active: boolean;
              maxUses?: number;
              uses?: number;
              minOrder?: number;
            }),
          }))
        );
      } catch (error) {
        console.error(
          "Failed to load coupons",
          error
        );
      }
    }

    loadCoupons();
  }, []);

  async function addCoupon() {
    const code = couponForm.code.trim();
    const value = Number(couponForm.value);

    if (!code || !value || value <= 0)
      return;

    try {
      setCouponSaving(true);

      await setDoc(doc(db, "coupons", code), {
        type: couponForm.type,
        value,
        active: true,
        maxUses:
          Number(couponForm.maxUses) || 1,
        uses: 0,
        minOrder:
          Number(couponForm.minOrder) || 0,
      });

      setCoupons((prev) => [
        ...prev.filter((c) => c.code !== code),
        {
          code,
          type: couponForm.type,
          value,
          active: true,
          maxUses:
            Number(couponForm.maxUses) || 1,
          uses: 0,
          minOrder:
            Number(couponForm.minOrder) || 0,
        },
      ]);

      setCouponForm({
        code: "",
        type: "percent",
        value: "",
        maxUses: "1",
        minOrder: "1500",
      });
    } catch (error) {
      console.error(
        "Failed to save coupon",
        error
      );
    } finally {
      setCouponSaving(false);
    }
  }

  async function toggleCoupon(c: {
    code: string;
    type: string;
    value: number;
    active: boolean;
  }) {
    try {
      await updateDoc(
        doc(db, "coupons", c.code),
        { active: !c.active }
      );

      setCoupons((prev) =>
        prev.map((x) =>
          x.code === c.code
            ? { ...x, active: !c.active }
            : x
        )
      );
    } catch (error) {
      console.error(
        "Failed to update coupon",
        error
      );
    }
  }

  async function removeCoupon(code: string) {
    try {
      await deleteDoc(
        doc(db, "coupons", code)
      );

      setCoupons((prev) =>
        prev.filter((c) => c.code !== code)
      );
    } catch (error) {
      console.error(
        "Failed to delete coupon",
        error
      );
    }
  }

  // الصورة الجديدة التي اختارها الأدمن
  const [logoFile, setLogoFile] =
    useState<File | null>(null);

  useEffect(() => {
    setStoreForm(settings);
  }, [settings]);

  useEffect(() => {
    setThemeForm(theme);
  }, [theme]);

  function handleStoreChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setStoreForm({
      ...storeForm,
      [e.target.name]: e.target.value,
    });
  }

  function handleThemeChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const value =
      e.target.type === "checkbox"
        ? e.target.checked
        : e.target.value;

    setThemeForm({
      ...themeForm,
      [e.target.name]: value,
    });
  }

  /*
   * =========================
   * LOGO
   * =========================
   */

  function handleLogo(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    // نتأكد أنها صورة
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // حد أقصى 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert("Logo image must be less than 5MB.");
      return;
    }

    // نخزن الملف فقط
    // ولن نضع Base64 داخل Firestore
    setLogoFile(file);

    // Preview مؤقت للأدمن
    const previewUrl =
      URL.createObjectURL(file);

    setStoreForm((prev) => ({
      ...prev,
      logo: previewUrl,
    }));
  }

  /*
   * =========================
   * SHIPPING
   * =========================
   */

  function handleShippingChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const value = Number(e.target.value);

    setStoreForm((prev) => ({
      ...prev,

      shippingRates: {
        ...prev.shippingRates,

        [e.target.name]: isNaN(value)
          ? 0
          : value,
      },
    }));
  }

  /*
   * =========================
   * POLICIES
   * =========================
   */

  function handlePolicyChange(
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) {
    setStoreForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  /*
   * =========================
   * SAVE STORE
   * =========================
   */

  async function saveStore() {
    try {
      setSaving(true);

      let finalLogo =
        settings.logo;

      /*
       * لو الأدمن اختار صورة جديدة
       * نرفعها على Cloudinary
       */
      if (logoFile) {
        finalLogo = await uploadImage(
          logoFile
        );
      }

      /*
       * البيانات التي سيتم حفظها
       * في Firestore
       */
      const dataToSave = {
        ...storeForm,
        logo: finalLogo,
      };

      await updateSettings(
        dataToSave
      );

      /*
       * الصورة أصبحت محفوظة،
       * لذلك نمسح الملف المؤقت
       */
      setLogoFile(null);

      /*
       * تحديث الفورم بالرابط الحقيقي
       */
      setStoreForm(dataToSave);

      alert(
        "Store Settings Saved Successfully"
      );
    } catch (error) {
      console.error(
        "Logo / Store Save Error:",
        error
      );

      alert(
        "Failed to save store settings. Please check the image upload settings and try again."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
   * =========================
   * SAVE THEME
   * =========================
   */

  function saveTheme() {
    updateTheme(themeForm);

    alert(
      "Theme Updated Successfully"
    );
  }

  if (loading) {
    return (
      <section className="admin-products">
        <h2>
          Loading Settings...
        </h2>
      </section>
    );
  }

  const shippingNames: Record<
    string,
    string
  > = {
    Cairo: "Cairo",
    Giza: "Giza",
    Alexandria: "Alexandria",
    Qalyubia: "Qalyubia",
    Dakahlia: "Dakahlia",
    Sharqia: "Sharqia",
    Gharbia: "Gharbia",
    Monufia: "Monufia",
    Beheira: "Beheira",
    KafrElSheikh:
      "Kafr El Sheikh",
    Damietta: "Damietta",
    PortSaid: "Port Said",
    Ismailia: "Ismailia",
    Suez: "Suez",
    NorthSinai:
      "North Sinai",
    SouthSinai:
      "South Sinai",
    Fayoum: "Fayoum",
    BeniSuef:
      "Beni Suef",
    Minya: "Minya",
    Assiut: "Assiut",
    Sohag: "Sohag",
    Qena: "Qena",
    Luxor: "Luxor",
    Aswan: "Aswan",
    RedSea: "Red Sea",
    NewValley:
      "New Valley",
    Matrouh:
      "Matrouh",
  };

  return (
    <section className="admin-products">

      {/* =========================
          HEADER
      ========================== */}

      <div className="admin-header">
        <h1>
          Store Settings
        </h1>

        <p>
          Manage Store, Shipping & Policies
        </p>
      </div>

      {/* =========================
          STORE INFORMATION
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Store Information
        </h2>

        <input
          name="storeName"
          placeholder="Store Name"
          value={
            storeForm.storeName
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="adminName"
          placeholder="Admin Name"
          value={
            storeForm.adminName
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="adminEmail"
          placeholder="Admin Email"
          value={
            storeForm.adminEmail
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="phone"
          placeholder="Phone"
          value={
            storeForm.phone
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="whatsapp"
          placeholder="WhatsApp"
          value={
            storeForm.whatsapp
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="address"
          placeholder="Address"
          value={
            storeForm.address
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="facebook"
          placeholder="Facebook"
          value={
            storeForm.facebook
          }
          onChange={
            handleStoreChange
          }
        />

        <input
          name="instagram"
          placeholder="Instagram"
          value={
            storeForm.instagram
          }
          onChange={
            handleStoreChange
          }
        />

        <br />

        {/* LOGO UPLOAD */}

        <input
          type="file"
          accept="image/*"
          onChange={handleLogo}
        />

        {storeForm.logo && (
          <div
            style={{
              marginTop: "20px",
            }}
          >
            <p
              style={{
                marginBottom: "10px",
                fontWeight: 600,
              }}
            >
              Logo Preview
            </p>

            <img
              src={storeForm.logo}
              alt="Store Logo"
              style={{
                width: 180,
                height: 100,
                objectFit: "contain",
                borderRadius: 12,
                border:
                  "1px solid #ddd",
                padding: 10,
                background:
                  "#fff",
              }}
            />
          </div>
        )}

        <br />

        <button
          onClick={saveStore}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Store"}
        </button>
      </div>

      {/* =========================
          SHIPPING SETTINGS
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Shipping Prices
        </h2>

        <p
          style={{
            marginBottom: "20px",
            color: "#666",
          }}
        >
          Set the shipping price for
          each governorate.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "15px",
          }}
        >
          {Object.entries(
            shippingNames
          ).map(
            ([key, name]) => (
              <div
                key={key}
                style={{
                  display: "flex",
                  flexDirection:
                    "column",
                  gap: "6px",
                }}
              >
                <label
                  style={{
                    fontWeight: 600,
                  }}
                >
                  {name}
                </label>

                <input
                  type="number"
                  min="0"
                  step="1"
                  name={key}
                  value={
                    storeForm
                      .shippingRates[
                        key as keyof typeof storeForm.shippingRates
                      ]
                  }
                  onChange={
                    handleShippingChange
                  }
                  placeholder="Shipping Price"
                />

                <small>
                  EGP
                </small>
              </div>
            )
          )}
        </div>

        <br />

        <button
          onClick={saveStore}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Shipping Prices"}
        </button>
      </div>

      {/* =========================
          RETURN POLICY
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Return Policy
        </h2>

        <p
          style={{
            color: "#666",
          }}
        >
          Write the complete return,
          exchange and refund policy
          displayed to customers.
        </p>

        <textarea
          name="returnPolicy"
          value={
            storeForm.returnPolicy
          }
          onChange={
            handlePolicyChange
          }
          rows={16}
          placeholder="Write your return and exchange policy here..."
          style={{
            width: "100%",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "10px",
            border:
              "1px solid #ddd",
            resize: "vertical",
            fontFamily:
              "inherit",
            fontSize: "15px",
            lineHeight: 1.7,
            boxSizing:
              "border-box",
          }}
        />

        <br />
        <br />

        <button
          onClick={saveStore}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Return Policy"}
        </button>
      </div>

      {/* =========================
          SHIPPING POLICY
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Shipping Policy
        </h2>

        <p
          style={{
            color: "#666",
          }}
        >
          Write the shipping
          information displayed to
          customers.
        </p>

        <textarea
          name="shippingPolicy"
          value={
            storeForm.shippingPolicy
          }
          onChange={
            handlePolicyChange
          }
          rows={8}
          placeholder="Write your shipping policy here..."
          style={{
            width: "100%",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "10px",
            border:
              "1px solid #ddd",
            resize: "vertical",
            fontFamily:
              "inherit",
            fontSize: "15px",
            boxSizing:
              "border-box",
          }}
        />

        <br />
        <br />

        <button
          onClick={saveStore}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Shipping Policy"}
        </button>
      </div>

      {/* =========================
          TERMS & CONDITIONS
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Terms & Conditions
        </h2>

        <p
          style={{
            color: "#666",
          }}
        >
          Write the complete terms
          and conditions displayed to
          customers.
        </p>

        <textarea
          name="termsAndConditions"
          value={
            storeForm.termsAndConditions
          }
          onChange={
            handlePolicyChange
          }
          rows={16}
          placeholder="Write your terms and conditions here..."
          style={{
            width: "100%",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "10px",
            border:
              "1px solid #ddd",
            resize: "vertical",
            fontFamily:
              "inherit",
            fontSize: "15px",
            lineHeight: 1.7,
            boxSizing:
              "border-box",
          }}
        />

        <br />
        <br />

        <button
          onClick={saveStore}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Terms & Conditions"}
        </button>
      </div>

      {/* =========================
          THEME SETTINGS
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>
          Theme Settings
        </h2>

        <label>
          Website Title
        </label>

        <input
          name="websiteTitle"
          value={
            themeForm.websiteTitle
          }
          onChange={
            handleThemeChange
          }
        />

        <label>
          Primary Color
        </label>

        <input
          type="color"
          name="primary"
          value={
            themeForm.primary
          }
          onChange={
            handleThemeChange
          }
        />

        <label>
          Secondary Color
        </label>

        <input
          type="color"
          name="secondary"
          value={
            themeForm.secondary
          }
          onChange={
            handleThemeChange
          }
        />

        <label>
          Navbar Color
        </label>

        <input
          type="color"
          name="navbar"
          value={
            themeForm.navbar
          }
          onChange={
            handleThemeChange
          }
        />

        <label>
          Footer Color
        </label>

        <input
          type="color"
          name="footer"
          value={
            themeForm.footer
          }
          onChange={
            handleThemeChange
          }
        />

        <label>
          Background
        </label>

        <input
          type="color"
          name="background"
          value={
            themeForm.background
          }
          onChange={
            handleThemeChange
          }
        />

        <br />

        <label>
          <input
            type="checkbox"
            name="darkMode"
            checked={
              themeForm.darkMode
            }
            onChange={
              handleThemeChange
            }
          />

          {" "}
          Dark Mode
        </label>

        <br />
        <br />

        <button
          onClick={saveTheme}
        >
          Save Theme
        </button>
      </div>

      {/* =========================
          COUPONS
      ========================== */}

      <div
        style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "15px",
          marginBottom: "30px",
        }}
      >
        <h2>Discount Coupons</h2>

        <p style={{ color: "#666" }}>
          Codes customers can apply at
          checkout. Percent = % off the
          products total, Fixed = EGP
          off.
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Code (e.g. CROC10)"
            value={couponForm.code}
            onChange={(e) =>
              setCouponForm({
                ...couponForm,
                code: e.target.value
                  .toUpperCase()
                  .replace(/\s/g, ""),
              })
            }
          />

          <select
            value={couponForm.type}
            onChange={(e) =>
              setCouponForm({
                ...couponForm,
                type: e.target.value,
              })
            }
            style={{ padding: "10px" }}
          >
            <option value="percent">
              Percent %
            </option>
            <option value="fixed">
              Fixed EGP
            </option>
          </select>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              fontSize: "12px",
              color: "#555",
            }}
          >
            <span>Discount value</span>
            <input
              type="number"
              min="1"
              placeholder="Value"
              value={couponForm.value}
              onChange={(e) =>
                setCouponForm({
                  ...couponForm,
                  value: e.target.value,
                })
              }
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              fontSize: "12px",
              color: "#555",
            }}
          >
            <span>Max uses (1 = once only)</span>
            <input
              type="number"
              min="1"
              placeholder="Max uses"
              title="Max uses (1 = once only)"
              value={couponForm.maxUses}
              onChange={(e) =>
                setCouponForm({
                  ...couponForm,
                  maxUses: e.target.value,
                })
              }
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              fontSize: "12px",
              color: "#555",
            }}
          >
            <span>Min order EGP (products total)</span>
            <input
              type="number"
              min="0"
              placeholder="Min order EGP"
              title="Minimum products total for this code (0 = no minimum)"
              value={couponForm.minOrder}
              onChange={(e) =>
                setCouponForm({
                  ...couponForm,
                  minOrder: e.target.value,
                })
              }
            />
          </label>

          <button
            onClick={addCoupon}
            disabled={couponSaving}
          >
            {couponSaving
              ? "Saving..."
              : "Add Coupon"}
          </button>
        </div>

        {coupons.length === 0 ? (
          <p style={{ color: "#666" }}>
            No coupons yet.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th align="left">Code</th>
                <th align="left">Type</th>
                <th align="left">Value</th>
                <th align="left">Used / Max</th>
                <th align="left">Min order</th>
                <th align="left">Active</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td>
                    <strong>{c.code}</strong>
                  </td>
                  <td>{c.type}</td>
                  <td>{c.value}</td>
                  <td>
                    {c.uses ?? 0} /{" "}
                    {(c.maxUses ?? 0) > 0
                      ? c.maxUses
                      : "∞"}
                  </td>
                  <td>
                    {(c.minOrder ?? 0) > 0
                      ? c.minOrder
                      : "-"}
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={c.active}
                      onChange={() =>
                        toggleCoupon(c)
                      }
                    />
                  </td>
                  <td>
                    <button
                      onClick={() =>
                        removeCoupon(c.code)
                      }
                      style={{
                        background:
                          "#E53935",
                        color: "#fff",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </section>
  );
}

export default AdminSettings;