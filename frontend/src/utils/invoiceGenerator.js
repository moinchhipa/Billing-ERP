import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const numberToWords = (num) => {
  if (num === 0) return "Zero Only";
  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const g = ["", "Thousand", "Million", "Billion"];

  const cap = (n) => {
    let s = "";
    if (n >= 100) {
      s += a[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      s += b[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      s += a[n] + " ";
    }
    return s.trim();
  };

  let str = "";
  let i = 0;
  let remaining = Math.round(num);

  while (remaining > 0) {
    let rem = remaining % 1000;
    if (rem > 0) {
      str = cap(rem) + " " + g[i] + " " + str;
    }
    remaining = Math.floor(remaining / 1000);
    i++;
  }
  return str.trim() + " Rupees Only";
};

export const PDFGenerator = async (id, apiFetch) => {
  try {
    const res = await apiFetch(`/api/invoices/${id}/pdf`, {
      method: "GET",
    });

    const jsonResult = await res.json();

    if (!jsonResult.success || !jsonResult.data) {
      throw new Error(
        jsonResult.message ||
          "Invalid payload format received from backend server structure.",
      );
    }

    const {
      organization,
      organizationAddress,
      organizationTaxDetails,
      billingSettings,
      invoiceFooter,
      invoice,
      customer,
      items,
      payment,
    } = jsonResult.data;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const primaryDark = [26, 54, 93]; // Deep Navy
    const lightGray = [244, 245, 247];
    const borderColor = [220, 220, 220];

    let startX = 15;
    let base64Logo = null;

    // Convert logoUrl to clean base64 format for jsPDF processing
    try {
      const convertImgToBase64 = (url) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          if (url.startsWith("http") && !url.includes(window.location.host)) {
            img.crossOrigin = "Anonymous";
          }
          img.src = url;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            try {
              resolve(canvas.toDataURL("image/png"));
            } catch (err) {
              reject(err);
            }
          };
          img.onerror = (err) => reject(err);
        });
      };

      try {
        if (organization?.logoUrl) {
          base64Logo = await convertImgToBase64(organization.logoUrl);
        } else {
          base64Logo = await convertImgToBase64("/logo.webp");
        }
      } catch (e) {
        console.warn(
          "Custom logo failed, trying default fallback logo.webp",
          e,
        );
        base64Logo = await convertImgToBase64("/logo.webp");
      }

      if (base64Logo) {
        doc.addImage(base64Logo, "PNG", 15, 15, 18, 18);
        startX = 38;
      }
    } catch (e) {
      console.warn(
        "Logo image format conversion skipped. Falling back to text layout adjustment.",
        e,
      );
      startX = 15;
    }

    // --- Corporate Identity Block (Header Left) ---
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...primaryDark);
    doc.text(organization?.name || "Cryonix IT", startX, 21);

    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);
    doc.setFont("helvetica", "italic");
    doc.text(organization?.tagline || "", startX, 26);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);
    doc.text(organizationAddress?.fullAddress || "", startX, 31);
    doc.text(
      `${organizationAddress?.city || ""}, ${organizationAddress?.state || ""} - ${organizationAddress?.pincode || ""}`,
      startX,
      36,
    );
    doc.text(
      `Email: ${organization?.email || ""} | Type: ${organization?.businessType || ""}`,
      startX,
      41,
    );

    if (organizationTaxDetails?.gstNumber) {
      doc.setFont("helvetica", "bold");
      doc.text(
        `GSTIN: ${organizationTaxDetails.gstNumber} | PAN: ${organizationTaxDetails.panNumber || ""}`,
        startX,
        46,
      );
    }

    // --- Invoice Metrics Panel (Header Right) ---
    doc.setFillColor(...lightGray);
    doc.rect(125, 15, 70, 36, "F");

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...primaryDark);
    doc.text("TAX INVOICE", 160, 22, { align: "center" });

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);

    const rightColX1 = 128;
    const rightColX2 = 192;
    let rightY = 28;

    const addHeaderRow = (label, value) => {
      doc.text(label, rightColX1, rightY);
      doc.setFont("helvetica", "bold");
      doc.text(String(value), rightColX2, rightY, { align: "right" });
      doc.setFont("helvetica", "normal");
      rightY += 5;
    };

    addHeaderRow("Invoice No:", invoice?.invoiceNumber);
    addHeaderRow("Date:", invoice?.invoiceDate);
    addHeaderRow("Currency:", billingSettings?.currency || "INR");
    addHeaderRow("Status:", (invoice?.status || "DRAFT").toUpperCase());

    // Horizontal Divider line
    doc.setDrawColor(...borderColor);
    doc.line(15, 56, 195, 56);

    // --- Bill To Customer Info Block ---
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 100, 100);
    doc.text("Bill To / Consignee:", 15, 63);

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(customer?.name || "Client Customer", 15, 69);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);
    doc.text(`Company: ${customer?.companyName || "N/A"}`, 15, 74);
    doc.text(`Billing Address: ${customer?.billingAddress || "N/A"}`, 15, 79);
    doc.text(
      `Phone: ${customer?.phone || "N/A"} | Email: ${customer?.email || "N/A"}`,
      15,
      84,
    );

    // --- Items Array Dynamic Table Map Generation ---
    const tableRows = items.map((wrap, index) => {
      const it = wrap.item;
      const pr = wrap.product;
      const parsedQty = parseFloat(it?.quantity || 1);

      return [
        index + 1,
        `${pr?.name || "Item"} - ${pr?.description || ""}\nHSN/SAC: ${pr?.hsnSacCode || "N/A"}`,
        `${parsedQty.toFixed(0)} ${pr?.unitType || "pcs"}`,
        parseFloat(it?.unitPrice || 0).toFixed(2),
        `${parseFloat(it?.gstPercent || 0).toFixed(0)}%`,
        parseFloat(it?.lineTotal || 0).toFixed(2),
      ];
    });

    // CRITICAL FIX: Calling functional import autoTable(doc, config) directly to avoid dependency execution errors
    autoTable(doc, {
      startY: 90,
      margin: { left: 15, right: 15 },
      head: [["#", "Item Details & HSN", "Qty", "Unit Rate", "GST", "Amount"]],
      body: tableRows,
      theme: "grid",
      headStyles: {
        fillColor: primaryDark,
        textColor: [255, 255, 255],
        fontSize: 9,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { width: 10, halign: "center" },
        1: { width: 75 },
        2: { width: 20, halign: "center" },
        3: { width: 25, halign: "right" },
        4: { width: 15, halign: "center" },
        5: { width: 30, halign: "right" },
      },
      styles: { fontSize: 9, cellPadding: 3, overflow: "linebreak" },
      willDrawCell: () => {
        doc.setDrawColor(...borderColor);
      },
    });

    let currentY = doc.lastAutoTable.finalY + 10;

    if (currentY > 215) {
      doc.addPage();
      currentY = 20;
    }

    // --- Summary Left Column: Total to Word Translations & Payment Notes ---
    let leftY = currentY;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(110, 110, 110);
    doc.text("Amount Chargeable in Words:", 15, leftY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    const wordString = numberToWords(
      Math.round(parseFloat(invoice?.total || 0)),
    );
    const splitWords = doc.splitTextToSize(wordString, 95);
    doc.text(splitWords, 15, leftY + 5);

    if (payment) {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(110, 110, 110);
      doc.text("Payment Information:", 15, leftY + 16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 0);
      doc.text(
        `Method: ${(payment.method || "CASH").toUpperCase()} | Note: ${payment.notes || "Paid"}`,
        15,
        leftY + 21,
      );
    }

    // --- Summary Right Column: Calculations Breakdown Stack ---
    const summaryX1 = 145;
    const summaryX2 = 192;

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);

    const calculatedSubtotal =
      parseFloat(invoice?.total || 0) - parseFloat(invoice?.taxAmmount || 0);

    doc.text("Subtotal (Before Tax):", summaryX1, currentY, { align: "right" });
    doc.text(calculatedSubtotal.toFixed(2), summaryX2, currentY, {
      align: "right",
    });
    currentY += 5.5;

    doc.text(
      `Tax Amount (${billingSettings?.taxType || "18%"}):`,
      summaryX1,
      currentY,
      { align: "right" },
    );
    doc.text(
      parseFloat(invoice?.taxAmmount || 0).toFixed(2),
      summaryX2,
      currentY,
      { align: "right" },
    );
    currentY += 5.5;

    doc.text("Discount Reductions:", summaryX1, currentY, { align: "right" });
    doc.text(
      parseFloat(invoice?.discount || 0).toFixed(2),
      summaryX2,
      currentY,
      { align: "right" },
    );
    currentY += 6.5;

    // Draw a prominent highlight box for Grand Total line item element
    doc.setFillColor(...lightGray);
    doc.rect(120, currentY - 4, 75, 7, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...primaryDark);
    doc.text("Grand Total:", summaryX1, currentY, { align: "right" });
    doc.text(
      `${parseFloat(invoice?.total || 0).toFixed(2)}`,
      summaryX2,
      currentY,
      { align: "right" },
    );

    // --- Document Footer Declarations ---
    currentY += 16;
    if (currentY > 235) {
      doc.addPage();
      currentY = 20;
    }

    doc.setDrawColor(...borderColor);
    doc.line(15, currentY, 195, currentY);
    currentY += 6;

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Terms & Conditions / Declarations:", 15, currentY);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(90, 90, 90);

    const splitTerms = doc.splitTextToSize(
      invoiceFooter?.termsConditions || "",
      110,
    );
    doc.text(splitTerms, 15, currentY + 4.5);

    const splitRefund = doc.splitTextToSize(
      invoiceFooter?.refundPolicy || "",
      110,
    );
    doc.text(splitRefund, 15, currentY + 14);

    doc.setFont("helvetica", "bolditalic");
    doc.setTextColor(...primaryDark);
    doc.setFontSize(10);
    doc.text(
      invoiceFooter?.thankYouMsg || "Thank you for your business!",
      15,
      currentY + 26,
    );

    // Signature Area Block configuration
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `For, ${organization?.name || "Cryonix IT"}`,
      192,
      currentY + 4.5,
      { align: "right" },
    );

    doc.setDrawColor(150, 150, 150);
    doc.line(140, currentY + 20, 192, currentY + 20);
    doc.text(
      invoiceFooter?.signatureLable || "Authorized Signatory",
      192,
      currentY + 24,
      { align: "right" },
    );

    // Stream download action prompt execution line
    doc.save(`Invoice-${invoice?.invoiceNumber || id}.pdf`);
  } catch (err) {
    console.error(
      "Critical layout processing breakdown during client-side PDF runtime translation:",
      err,
    );
    alert(`PDF compilation issue: ${err.message || err}`);
  }
};
