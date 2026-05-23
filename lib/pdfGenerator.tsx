import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, renderToBuffer } from '@react-pdf/renderer';
import path from 'path';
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

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Amiri',
  },
  header: {
    textAlign: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#d2b48c',
    paddingBottom: 10,
  },
  headerTextAr: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  headerTextFr: { fontSize: 11, marginBottom: 2 },
  headerSub: { fontSize: 10, marginBottom: 2 },
  titleAr: { fontSize: 18, fontWeight: 'bold', marginBottom: 5, marginTop: 10 },
  titleFr: { fontSize: 12, marginBottom: 10 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    backgroundColor: '#f5f0e6',
    padding: 5,
    marginBottom: 10,
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row-reverse',
    marginBottom: 8,
  },
  labelContainer: {
    width: 200,
  },
  labelAr: { fontSize: 12, fontWeight: 'bold', textAlign: 'right' },
  labelFr: { fontSize: 9, color: '#666666', textAlign: 'right', marginTop: 1 },
  value: { fontSize: 12, textAlign: 'right', flex: 1, marginRight: 10 },
  stamp: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#d2b48c',
    paddingTop: 10,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  stampText: { fontSize: 10, textAlign: 'center' },
  stampFr: { fontSize: 9, color: '#666666', textAlign: 'center', marginTop: 2 }
});

// Helper for Arabic text -- reshape characters for proper PDF rendering
const ar = (text: string | null | undefined) => {
  if (!text) return "---";
  try {
    return ArabicShaper.convertArabic(text);
  } catch {
    return text;
  }
};

const Header = ({ titleAr, titleFr }: { titleAr: string, titleFr: string }) => (
  <View style={styles.header}>
    <Text style={styles.headerTextAr}>{ar('المملكة المغربية')}</Text>
    <Text style={styles.headerTextFr}>Royaume du Maroc</Text>
    <Text style={styles.headerSub}>{ar('وزارة الداخلية')}</Text>
    <Text style={styles.headerSub}>Ministère de l'Intérieur</Text>
    
    <Text style={styles.titleAr}>{ar(titleAr)}</Text>
    <Text style={styles.titleFr}>{titleFr}</Text>
  </View>
);

const FieldRow = ({ labelAr, labelFr, value }: { labelAr: string, labelFr?: string, value: string }) => (
  <View style={styles.row}>
    <View style={styles.labelContainer}>
      <Text style={styles.labelAr}>{ar(labelAr)}</Text>
      {labelFr && <Text style={styles.labelFr}>{labelFr}</Text>}
    </View>
    <Text style={styles.value}>{ar(value)}</Text>
  </View>
);


export async function generateComplaintPDFBuffer(data: any): Promise<Buffer> {
  const doc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header titleAr="وصل إيداع شكاية إلكترونية" titleFr="Récépissé de Dépôt de Plainte en Ligne" />
        
        <Text style={styles.sectionTitle}>{ar('معلومات المشتكي')}</Text>
        <FieldRow labelAr="الاسم الكامل" labelFr="Nom Complet" value={data.fullName} />
        <FieldRow labelAr="رقم البطاقة الوطنية" labelFr="N° CIN" value={data.cin} />
        <FieldRow labelAr="الهاتف" labelFr="Téléphone" value={data.phone} />
        <FieldRow labelAr="البريد الإلكتروني" labelFr="E-mail" value={data.email} />

        <Text style={styles.sectionTitle}>{ar('تفاصيل الشكاية')}</Text>
        <FieldRow labelAr="رقم المرجع" labelFr="Référence" value={data.referenceNumber} />
        <FieldRow labelAr="نوع الشكاية" labelFr="Type de Plainte" value={data.compType} />
        <FieldRow labelAr="القطاع المعني" labelFr="Ministère Concerné" value={data.ministry} />
        <FieldRow labelAr="موضوع الشكاية" labelFr="Description" value={data.description} />

        <View style={styles.stamp}>
          <View style={{ width: 180 }}>
            <Text style={styles.stampText}>{ar('البوابة الوطنية للشكايات - المندوبية')}</Text>
            <Text style={styles.stampFr}>Portail National des Plaintes</Text>
          </View>
          <View style={{ width: 180 }}>
            <Text style={styles.stampText}>{ar(`تاريخ الإيداع: ${new Date().toISOString().split('T')[0]}`)}</Text>
            <Text style={styles.stampFr}>Date de dépôt</Text>
          </View>
        </View>
      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}

