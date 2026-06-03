import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, renderToBuffer, Image } from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';
import { ArabicShaper } from 'arabic-persian-reshaper';

// On Vercel, public files are in process.cwd()/public
const fontDir = path.join(process.cwd(), 'public', 'fonts');

try {
  Font.register({
    family: 'Amiri',
    fonts: [
      { src: path.join(fontDir, 'Amiri-Regular.ttf') },
      { src: path.join(fontDir, 'Amiri-Bold.ttf'), fontWeight: 'bold' },
    ]
  });
} catch (e) {
  console.warn("Could not register fonts. Ensure public/fonts/Amiri-Regular.ttf exists.", e);
}

// Helper for Arabic text -- reshape characters for proper PDF rendering
const ar = (text: string | null | undefined) => {
  if (!text) return "---";
  try {
    return ArabicShaper.convertArabic(text);
  } catch {
    return text;
  }
};

const BORDER_COLOR = '#333333';
const LIGHT_GRAY = '#f5f5f5';
const SECTION_BG = '#e8e8e8';

const s = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    paddingBottom: 40,
    fontFamily: 'Amiri',
    fontSize: 10,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
  },

  // -- Document Header --
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: BORDER_COLOR,
  },
  headerLeft: {
    width: '40%',
    textAlign: 'left',
  },
  headerRight: {
    width: '40%',
    textAlign: 'right',
  },
  headerCenter: {
    width: '20%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextMain: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  headerTextSub: {
    fontSize: 9,
    marginBottom: 1,
  },

  // -- Document Title --
  titleBlock: {
    textAlign: 'center',
    marginBottom: 8,
  },
  titleFr: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  titleAr: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  titleDivider: {
    fontSize: 10,
    color: '#888888',
    marginBottom: 8,
  },

  // -- Reference Box (top-right corner style) --
  refBox: {
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 6,
    marginBottom: 10,
    alignSelf: 'flex-end',
    minWidth: 200,
  },
  refBoxTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  refBoxTitleFr: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  refBoxTitleAr: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  refBoxValue: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingTop: 3,
    paddingBottom: 3,
    backgroundColor: LIGHT_GRAY,
    letterSpacing: 1,
  },

  // -- Attestation Paragraph --
  attestBlock: {
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  attestText: {
    fontSize: 9,
    lineHeight: 1.5,
    marginBottom: 3,
  },

  // -- Section Headers --
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: SECTION_BG,
    borderTopWidth: 1,
    borderTopColor: BORDER_COLOR,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    paddingVertical: 5,
    paddingHorizontal: 8,
    marginBottom: 0,
    marginTop: 8,
  },
  sectionHeaderFr: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'left',
    width: '50%',
  },
  sectionHeaderAr: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'right',
    width: '50%',
  },

  // -- Data Rows --
  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#cccccc',
    paddingVertical: 5,
    paddingHorizontal: 8,
    minHeight: 22,
    alignItems: 'center',
  },
  dataRowAlt: {
    backgroundColor: LIGHT_GRAY,
  },
  dataLabelFr: {
    fontSize: 9,
    fontWeight: 'bold',
    width: '25%',
    textAlign: 'left',
  },
  dataColon: {
    fontSize: 9,
    width: '3%',
    textAlign: 'center',
  },
  dataValue: {
    fontSize: 9,
    width: '44%',
    textAlign: 'left',
    paddingLeft: 4,
  },
  dataLabelAr: {
    fontSize: 9,
    fontWeight: 'bold',
    width: '28%',
    textAlign: 'right',
  },

  // -- Info Box --
  infoBox: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#999999',
    borderRadius: 3,
    padding: 8,
    marginTop: 14,
    marginBottom: 14,
    backgroundColor: LIGHT_GRAY,
    alignItems: 'flex-start',
  },
  infoIcon: {
    width: 20,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555555',
    marginRight: 6,
  },
  infoTexts: {
    flex: 1,
  },
  infoTextFr: {
    fontSize: 7.5,
    lineHeight: 1.4,
    marginBottom: 2,
  },
  infoTextAr: {
    fontSize: 7.5,
    lineHeight: 1.4,
    textAlign: 'right',
  },

  // -- Footer Area --
  footerArea: {
    marginTop: 'auto',
  },
  footerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1.5,
    borderTopColor: BORDER_COLOR,
    paddingTop: 10,
    marginBottom: 10,
  },
  footerDateBlock: {
    width: '30%',
  },
  footerDateLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  footerDateValue: {
    fontSize: 8,
  },
  footerStampBlock: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerStampTextAr: {
    fontSize: 7,
    textAlign: 'center',
  },
  footerStampTextFr: {
    fontSize: 7,
    textAlign: 'center',
    color: '#666666',
  },
  footerSigBlock: {
    width: '30%',
    alignItems: 'center',
  },
  footerSigTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 1,
  },
  footerSigTitleAr: {
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  footerSigName: {
    fontSize: 8,
    textAlign: 'center',
    marginBottom: 1,
  },
  footerSigNameAr: {
    fontSize: 8,
    textAlign: 'center',
  },
  footerDisclaimer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 0.5,
    borderTopColor: '#cccccc',
    paddingTop: 5,
  },
  disclaimerFr: {
    fontSize: 6,
    color: '#888888',
    width: '48%',
    textAlign: 'left',
    lineHeight: 1.4,
  },
  disclaimerAr: {
    fontSize: 6,
    color: '#888888',
    width: '48%',
    textAlign: 'right',
    lineHeight: 1.4,
  },
  qrBlock: {
    width: '34%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrLabel: {
    fontSize: 6,
    color: '#555555',
    textAlign: 'center',
    marginTop: 3,
  },
  qrLabelAr: {
    fontSize: 6,
    color: '#555555',
    textAlign: 'center',
  },
});

// Bilingual data row component matching the reference document layout
const DataRow = ({
  labelFr,
  value,
  labelAr,
  alt = false,
}: {
  labelFr: string;
  value: string;
  labelAr: string;
  alt?: boolean;
}) => (
  <View style={[s.dataRow, alt ? s.dataRowAlt : {}]}>
    <Text style={s.dataLabelFr}>{labelFr}</Text>
    <Text style={s.dataColon}>:</Text>
    <Text style={s.dataValue}>{value || '---'}</Text>
    <Text style={s.dataLabelAr}>{ar(labelAr)}</Text>
  </View>
);

export async function generateComplaintPDFBuffer(data: any): Promise<Buffer> {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toTimeString().split(' ')[0];
  const fullDateStr = `${dateStr} ${timeStr}`;

  let logoSrc: any = undefined;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'minister-logo.png');
    const logoBuffer = fs.readFileSync(logoPath);
    logoSrc = { data: logoBuffer, format: 'png' };
  } catch (e) {
    console.warn("Could not load minister-logo.png", e);
  }

  let tampoSrc: any = undefined;
  try {
    const tampoPath = path.join(process.cwd(), 'public', 'tampo.png');
    const tampoBuffer = fs.readFileSync(tampoPath);
    tampoSrc = { data: tampoBuffer, format: 'png' };
  } catch (e) {
    console.warn("Could not load tampo.png", e);
  }

  // Fetch QR code as buffer — encodes the /track?ref=... URL
  let qrSrc: any = undefined;
  try {
    const appHost = data.appHost || 'https://citizen-app-three.vercel.app';
    const trackingUrl = `${appHost}/track?ref=${data.referenceNumber}`;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&margin=2&data=${encodeURIComponent(trackingUrl)}`;
    const qrRes = await fetch(qrApiUrl);
    if (qrRes.ok) {
      const qrArrayBuffer = await qrRes.arrayBuffer();
      const qrBuffer = Buffer.from(qrArrayBuffer);
      qrSrc = { data: qrBuffer, format: 'png' };
    }
  } catch (e) {
    console.warn("Could not fetch QR code:", e);
  }

  const doc = (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ===== HEADER: Kingdom of Morocco ===== */}
        <View style={s.headerRow}>
          <View style={s.headerLeft}>
            <Text style={s.headerTextMain}>Royaume du Maroc</Text>
            <Text style={s.headerTextSub}>{"Ministère de l'Intérieur"}</Text>
            <Text style={s.headerTextSub}>{"Secrétariat Général"}</Text>
          </View>
          <View style={s.headerCenter}>
            {logoSrc ? (
              <Image 
                src={logoSrc} 
                style={{ width: 50, height: 50, objectFit: 'contain' }} 
              />
            ) : (
              <Text style={{ fontSize: 28, textAlign: 'center', color: '#333' }}>*</Text>
            )}
          </View>
          <View style={s.headerRight}>
            <Text style={s.headerTextMain}>{ar('المملكة المغربية')}</Text>
            <Text style={s.headerTextSub}>{ar('وزارة الداخلية')}</Text>
            <Text style={s.headerTextSub}>{ar('الكتابة العامة')}</Text>
          </View>
        </View>

        {/* ===== TITLE ===== */}
        <View style={s.titleBlock}>
          <Text style={s.titleFr}>{"Récépissé de Dépôt de Plainte en Ligne"}</Text>
          <Text style={s.titleAr}>{ar('وصل إيداع شكاية إلكترونية')}</Text>
          <Text style={s.titleDivider}>{"---"}</Text>
        </View>

        {/* ===== REFERENCE NUMBER BOX ===== */}
        <View style={s.refBox}>
          <View style={s.refBoxTitle}>
            <Text style={s.refBoxTitleFr}>{"Numéro de Référence"}</Text>
            <Text style={s.refBoxTitleAr}>{ar('رقم المرجع')}</Text>
          </View>
          <Text style={s.refBoxValue}>{data.referenceNumber || '---'}</Text>
        </View>

        {/* ===== ATTESTATION TEXT ===== */}
        <View style={s.attestBlock}>
          <Text style={s.attestText}>
            {"Le présent récépissé atteste que votre plainte a été déposée avec succès sur la plateforme électronique."}
          </Text>
          <Text style={[s.attestText, { textAlign: 'right' }]}>
            {ar('يشهد هذا الوصل بأن الشكاية الخاصة بكم قد تم إيداعها بنجاح على المنصة الإلكترونية.')}
          </Text>
        </View>

        {/* ===== SECTION 1: CITIZEN INFORMATION ===== */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionHeaderFr}>{"1. INFORMATIONS DU CITOYEN"}</Text>
          <Text style={s.sectionHeaderAr}>{ar('1. معلومات المواطن')}</Text>
        </View>
        <DataRow labelFr="Nom Complet" value={data.fullName} labelAr="الاسم الكامل" />
        <DataRow labelFr="CIN / Carte Nationale" value={data.cin} labelAr="رقم البطاقة الوطنية" alt />
        <DataRow labelFr="Téléphone" value={data.phone} labelAr="رقم الهاتف" />
        <DataRow labelFr="Email" value={data.email} labelAr="البريد الإلكتروني" alt />

        {/* ===== SECTION 2: COMPLAINT DETAILS ===== */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionHeaderFr}>{"2. DÉTAILS DE LA PLAINTE"}</Text>
          <Text style={s.sectionHeaderAr}>{ar('2. تفاصيل الشكاية')}</Text>
        </View>
        <DataRow labelFr="Sujet de la Plainte" value={data.compType} labelAr="موضوع الشكاية" />
        <DataRow labelFr="Catégorie" value={data.ministry} labelAr="الفئة" alt />
        <DataRow labelFr="Description" value={data.description} labelAr="وصف الشكاية" />
        <DataRow labelFr="Date de Dépôt" value={fullDateStr} labelAr="تاريخ الإيداع" alt />
        <DataRow labelFr="Identifiant de Suivi" value={data.referenceNumber} labelAr="رقم التتبع" />
        <DataRow labelFr="Statut de la Plainte" value="Reçue" labelAr="حالة الشكاية" alt />

        {/* ===== INFO BOX ===== */}
        <View style={s.infoBox}>
          <Text style={s.infoIcon}>{"(i)"}</Text>
          <View style={s.infoTexts}>
            <Text style={s.infoTextFr}>
              {"Vous pouvez utiliser votre numéro de référence pour suivre l'état d'avancement de votre plainte."}
            </Text>
            <Text style={s.infoTextAr}>
              {ar('يمكنكم استخدام رقم المرجع لتتبع حالة الشكاية.')}
            </Text>
          </View>
        </View>

        {/* ===== FOOTER AREA ===== */}
        <View style={s.footerArea}>
          <View style={s.footerTop}>
            {/* Left: Date of issuance */}
            <View style={s.footerDateBlock}>
              <Text style={s.footerDateLabel}>{"Date d'émission :"}</Text>
              <Text style={s.footerDateValue}>{dateStr}</Text>
              <Text style={[s.footerDateLabel, { marginTop: 2 }]}>{ar('تاريخ الإصدار :')}</Text>
            </View>

            {/* Center: QR Code for tracking */}
            <View style={s.qrBlock}>
              {qrSrc ? (
                <Image src={qrSrc} style={{ width: 60, height: 60 }} />
              ) : (
                <Text style={{ fontSize: 7, textAlign: 'center', color: '#888' }}>[QR]</Text>
              )}
              <Text style={s.qrLabel}>{"Scanner pour suivre"}</Text>
              <Text style={s.qrLabelAr}>{ar('امسح لمتابعة الشكاية')}</Text>
            </View>

            {/* Right: Electronic Signature */}
            <View style={s.footerSigBlock}>
              <Text style={s.footerSigTitle}>{"Signature Électronique"}</Text>
              <Text style={s.footerSigTitleAr}>{ar('توقيع إلكتروني')}</Text>
              {tampoSrc && (
                <Image src={tampoSrc} style={{ width: 50, height: 50, objectFit: 'contain', marginVertical: 4 }} />
              )}
              <Text style={s.footerSigName}>{"Le Secrétaire Général"}</Text>
              <Text style={s.footerSigNameAr}>{ar('الكاتب العام')}</Text>
            </View>
          </View>

          {/* Disclaimer */}
          <View style={s.footerDisclaimer}>
            <Text style={s.disclaimerFr}>
              {"Ce document est généré électroniquement et ne nécessite pas de signature manuscrite.\nPour vérification, veuillez consulter la plateforme officielle."}
            </Text>
            <Text style={s.disclaimerAr}>
              {ar('تم إصدار هذا الوصل إلكترونيا ولا يتطلب توقيعا يدويا.')}
              {'\n'}
              {ar('للتحقق، يرجى زيارة المنصة الرسمية.')}
            </Text>
          </View>
        </View>

      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}

export async function generateResolutionPDFBuffer(data: any): Promise<Buffer> {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toTimeString().split(' ')[0];
  const fullDateStr = `${dateStr} ${timeStr}`;

  let logoSrc: any = undefined;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'minister-logo.png');
    const logoBuffer = fs.readFileSync(logoPath);
    logoSrc = { data: logoBuffer, format: 'png' };
  } catch (e) {
    console.warn("Could not load minister-logo.png", e);
  }

  let tampoSrc: any = undefined;
  try {
    const tampoPath = path.join(process.cwd(), 'public', 'tampo.png');
    const tampoBuffer = fs.readFileSync(tampoPath);
    tampoSrc = { data: tampoBuffer, format: 'png' };
  } catch (e) {
    console.warn("Could not load tampo.png", e);
  }

  let qrSrc: any = undefined;
  try {
    const appHost = data.appHost || 'https://citizen-app-three.vercel.app';
    const trackingUrl = `${appHost}/track?ref=${data.referenceNumber}`;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&margin=2&data=${encodeURIComponent(trackingUrl)}`;
    const qrRes = await fetch(qrApiUrl);
    if (qrRes.ok) {
      const qrArrayBuffer = await qrRes.arrayBuffer();
      const qrBuffer = Buffer.from(qrArrayBuffer);
      qrSrc = { data: qrBuffer, format: 'png' };
    }
  } catch (e) {
    console.warn("Could not fetch QR code:", e);
  }

  const doc = (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ===== HEADER: Kingdom of Morocco ===== */}
        <View style={s.headerRow}>
          <View style={s.headerLeft}>
            <Text style={s.headerTextMain}>Royaume du Maroc</Text>
            <Text style={s.headerTextSub}>{"Ministère de l'Intérieur"}</Text>
            <Text style={s.headerTextSub}>{"Secrétariat Général"}</Text>
          </View>
          <View style={s.headerCenter}>
            {logoSrc ? (
              <Image 
                src={logoSrc} 
                style={{ width: 50, height: 50, objectFit: 'contain' }} 
              />
            ) : (
              <Text style={{ fontSize: 28, textAlign: 'center', color: '#333' }}>*</Text>
            )}
          </View>
          <View style={s.headerRight}>
            <Text style={s.headerTextMain}>{ar('المملكة المغربية')}</Text>
            <Text style={s.headerTextSub}>{ar('وزارة الداخلية')}</Text>
            <Text style={s.headerTextSub}>{ar('الكتابة العامة')}</Text>
          </View>
        </View>

        {/* ===== TITLE ===== */}
        <View style={s.titleBlock}>
          <Text style={s.titleFr}>{"Rapport de Résolution et Clôture de Plainte"}</Text>
          <Text style={s.titleAr}>{ar('تقرير معالجة وإغلاق شكاية إلكترونية')}</Text>
          <Text style={s.titleDivider}>{"---"}</Text>
        </View>

        {/* ===== REFERENCE NUMBER BOX ===== */}
        <View style={s.refBox}>
          <View style={s.refBoxTitle}>
            <Text style={s.refBoxTitleFr}>{"Numéro de Référence"}</Text>
            <Text style={s.refBoxTitleAr}>{ar('رقم المرجع')}</Text>
          </View>
          <Text style={s.refBoxValue}>{data.referenceNumber || '---'}</Text>
        </View>

        {/* ===== ATTESTATION ===== */}
        <View style={s.attestBlock}>
          <Text style={s.attestText}>
            {"Le présent document atteste que la plainte mentionnée ci-dessous a été officiellement traitée et résolue par les services concernés."}
          </Text>
          <Text style={[s.attestText, { textAlign: 'right' }]}>
            {ar('يشهد هذا المستند بأن الشكاية المشار إليها أدناه قد تم معالجتها وإغلاقها رسمياً من قبل المصالح المعنية.')}
          </Text>
        </View>

        {/* ===== SECTION 1: CITIZEN INFORMATION ===== */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionHeaderFr}>{"1. INFORMATIONS DU CITOYEN"}</Text>
          <Text style={s.sectionHeaderAr}>{ar('1. معلومات المواطن')}</Text>
        </View>
        <DataRow labelFr="Nom Complet" value={data.fullName} labelAr="الاسم الكامل" />
        <DataRow labelFr="CIN / Carte Nationale" value={data.cin} labelAr="رقم البطاقة الوطنية" alt />
        <DataRow labelFr="Téléphone" value={data.phone} labelAr="رقم الهاتف" />
        <DataRow labelFr="Email" value={data.email} labelAr="البريد الإلكتروني" alt />

        {/* ===== SECTION 2: COMPLAINT DETAILS ===== */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionHeaderFr}>{"2. DÉTAILS DE LA PLAINTE ORIGINALE"}</Text>
          <Text style={s.sectionHeaderAr}>{ar('2. تفاصيل الشكاية الأصلية')}</Text>
        </View>
        <DataRow labelFr="Sujet de la Plainte" value={data.compType} labelAr="موضوع الشكاية" />
        <DataRow labelFr="Ministère" value={data.ministry} labelAr="الوزارة" alt />
        <DataRow labelFr="Description" value={data.description} labelAr="وصف الشكاية" />

        {/* ===== SECTION 3: RESOLUTION DETAILS ===== */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionHeaderFr}>{"3. DÉCISION DE RÉSOLUTION ET CLÔTURE"}</Text>
          <Text style={s.sectionHeaderAr}>{ar('3. قرار المعالجة والإغلاق')}</Text>
        </View>
        <DataRow labelFr="Date de Résolution" value={data.resolvedAt || dateStr} labelAr="تاريخ المعالجة" />
        <DataRow labelFr="Décision / Actions" value={data.resolutionDetails} labelAr="القرار / الإجراءات" alt />
        <DataRow labelFr="Signataire Autorisé" value={data.signatory || 'Service Administration'} labelAr="المصلحة الموقعة" />

        {/* ===== FOOTER AREA ===== */}
        <View style={s.footerArea}>
          <View style={s.footerTop}>
            <View style={s.footerDateBlock}>
              <Text style={s.footerDateLabel}>{"Date de clôture :"}</Text>
              <Text style={s.footerDateValue}>{data.resolvedAt || dateStr}</Text>
            </View>

            <View style={s.qrBlock}>
              {qrSrc ? (
                <Image src={qrSrc} style={{ width: 60, height: 60 }} />
              ) : (
                <Text style={{ fontSize: 7, textAlign: 'center', color: '#888' }}>[QR]</Text>
              )}
              <Text style={s.qrLabel}>{"Vérifier en ligne"}</Text>
              <Text style={s.qrLabelAr}>{ar('التحقق على الإنترنت')}</Text>
            </View>

            <View style={s.footerSigBlock}>
              <Text style={s.footerSigTitle}>{"Signature et Cachet"}</Text>
              <Text style={s.footerSigTitleAr}>{ar('التوقيع والختم')}</Text>
              {tampoSrc && (
                <Image src={tampoSrc} style={{ width: 50, height: 50, objectFit: 'contain', marginVertical: 4 }} />
              )}
              <Text style={s.footerSigName}>{data.signatory || 'Le Secrétaire Général'}</Text>
            </View>
          </View>

          <View style={s.footerDisclaimer}>
            <Text style={s.disclaimerFr}>
              {"Ce document officiel est généré électroniquement par le portail E-CITIZEN suite à la clôture de la procédure administrative."}
            </Text>
            <Text style={s.disclaimerAr}>
              {ar('تم إصدار هذه الوثيقة الرسمية إلكترونياً من طرف بوابة المواطن إثر إغلاق المسطرة الإدارية.')}
            </Text>
          </View>
        </View>

      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}
