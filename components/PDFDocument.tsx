import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

interface DeviceDetail {
  type: string;
  serialNumber: string;
  brandName: string;
  series: string;
}

interface PDFData {
  companyName: string;
  logo: string | null;
  memoNumber: string;
  address: string;
  userName: string;
  deviceDetail: DeviceDetail;
  devicePhotos: string[];
  serviceStatus: string;
  issueDetails: string;
  resolution: string;
  engineerName: string;
  dateStart: string;
  dateEnd: string;
  signatureEngineer: string | null;
  signatureUser: string | null;
}
const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 10, fontFamily: "Helvetica" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  logo: { width: 85, maxHeight: 85, marginRight: 10 },
  logoPlaceholder: { width: 85, height: 85, borderStyle: "dashed", borderWidth: 1, borderColor: "#9ca3af", justifyContent: "center", alignItems: "center", marginRight: 10 },
  logoPlaceholderText: { fontSize: 8, color: "#9ca3af", textAlign: "center" },
  companyName: { fontSize: 13, fontWeight: "bold" },
  titleSection: { alignItems: "flex-end", justifyContent: "center" },
  title: { fontSize: 14, fontWeight: "bold", textAlign: "right" },
  headerDivider: { borderBottomWidth: 2, borderBottomColor: "#374151", marginBottom: 16 },

  sectionBadge: { backgroundColor: "#e5e7eb", paddingHorizontal: 6, paddingVertical: 2, marginBottom: 8, alignSelf: "flex-start" },
  sectionBadgeText: { fontSize: 7, fontWeight: "bold", color: "#374151" },
  sectionSpacer: { height: 14 },

  gridRow: { flexDirection: "row", marginBottom: 8 },
  gridCol: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", padding: 7 },
  gridColLeft: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", padding: 7, marginRight: 4 },
  gridColRight: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", padding: 7, marginLeft: 4 },
  fieldBoxFull: { borderWidth: 1, borderColor: "#d1d5db", padding: 7, marginBottom: 8 },
  fieldLabel: { fontSize: 7, fontWeight: "bold", color: "#6b7280", marginBottom: 2 },
  fieldValue: { fontSize: 10, color: "#111827" },

  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, alignSelf: "flex-start" },
  statusBadgeText: { fontSize: 8, fontWeight: "bold", color: "#ffffff" },

  photoGrid: { flexDirection: "row", flexWrap: "wrap" },
  photoBox: { width: 100, height: 80, borderWidth: 1, borderColor: "#d1d5db", marginRight: 6, marginBottom: 6 },
  photoImage: { width: "100%", height: "100%", objectFit: "cover" },
  photoPlaceholder: { width: 100, height: 80, borderStyle: "dashed", borderWidth: 1, borderColor: "#9ca3af", justifyContent: "center", alignItems: "center", marginRight: 6, marginBottom: 6 },
  photoPlaceholderText: { fontSize: 7, color: "#9ca3af" },

  coloredBox: { flex: 1, borderWidth: 1, borderColor: "#d1d5db" },
  coloredBoxLeft: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", marginRight: 4 },
  coloredBoxRight: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", marginLeft: 4 },
  coloredBoxHeader: { backgroundColor: "#f3f4f6", paddingHorizontal: 8, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "#d1d5db" },
  coloredBoxHeaderText: { fontSize: 8, fontWeight: "bold", color: "#374151" },
  coloredBoxBody: { padding: 7 },

  signatureBox: { flex: 1, borderWidth: 1, borderColor: "#d1d5db" },
  signatureBoxLeft: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", marginRight: 4 },
  signatureBoxRight: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", marginLeft: 4 },
  sigHeader: { backgroundColor: "#f3f4f6", paddingHorizontal: 8, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "#d1d5db" },
  sigHeaderText: { fontSize: 8, fontWeight: "bold", color: "#374151" },
  sigBody: { padding: 8, alignItems: "center" },
  sigImage: { width: 140, height: 60, marginBottom: 4 },
  sigEmptyBox: { width: 140, height: 60, borderStyle: "dashed", borderWidth: 1, borderColor: "#9ca3af", justifyContent: "center", alignItems: "center", marginBottom: 4 },
  sigEmptyText: { fontSize: 8, color: "#9ca3af" },
  sigLine: { borderBottomWidth: 1, borderBottomColor: "#374151", width: "70%", marginBottom: 3 },
  sigName: { fontSize: 9, color: "#111827", marginBottom: 2 },
  sigDate: { fontSize: 7, color: "#6b7280" },
  signatureSpacer: { height: 6 },

  footer: { borderTopWidth: 0.5, borderTopColor: "#d1d5db", paddingTop: 4, alignItems: "center", marginTop: 20 },
  footerText: { fontSize: 7, color: "#9ca3af" },
});
function formatDateIndonesia(dt: string): string {
  if (!dt) return "_____________";
  try {
    const d = new Date(dt);
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  } catch { return dt; }
}

function formatDate(dt: string): string {
  if (!dt) return "-";
  try {
    const d = new Date(dt);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch { return dt; }
}

function formatTime(dt: string): string {
  if (!dt) return "";
  try {
    const d = new Date(dt);
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}

const statusColors: Record<string, string> = {
  Closed: "#16a34a",
  "Not Complete": "#dc2626",
  Reschedule: "#ca8a04",
  Pending: "#6b7280",
};

function buildDeviceDetailText(dd: DeviceDetail): string {
  const parts: string[] = [];
  if (dd.type) parts.push("Type: " + dd.type);
  if (dd.brandName) parts.push("Brand: " + dd.brandName);
  if (dd.series) parts.push("Series: " + dd.series);
  if (dd.serialNumber) parts.push("S/N: " + dd.serialNumber);
  return parts.length > 0 ? parts.join(" | ") : "-";
}
export default function PDFDocument({ data }: { data: PDFData }) {
  const hasLogo = Boolean(data.logo);
  const sigDate = data.dateStart ? formatDateIndonesia(data.dateStart) : "_____________";

  return (
    <Document>
      <Page size="A4">
        <View style={styles.page}>

          {/* ─── HEADER ─── */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              {hasLogo ? (
                <Image src={data.logo!} style={styles.logo} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Text style={styles.logoPlaceholderText}>Logo{"\n"}Perusahaan</Text>
                </View>
              )}
              <View>
                <Text style={styles.companyName}>{data.companyName}</Text>
              </View>
            </View>
            <View style={styles.titleSection}>
              <Text style={styles.title}>MANAGED SERVICE REPORT</Text>
            </View>
          </View>
          <View style={styles.headerDivider} />

          {/* ─── SECTION 1: INFORMASI SERVIS ─── */}
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>INFORMASI SERVIS</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridColLeft}>
              <Text style={styles.fieldLabel}>MEMO NUMBER</Text>
              <Text style={styles.fieldValue}>{data.memoNumber || "-"}</Text>
            </View>
            <View style={styles.gridColRight}>
              <Text style={styles.fieldLabel}>SERVICE STATUS</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColors[data.serviceStatus] || "#6b7280" }]}>
                <Text style={styles.statusBadgeText}>{data.serviceStatus || "—"}</Text>
              </View>
            </View>
          </View>

          <View style={styles.fieldBoxFull}>
            <Text style={styles.fieldLabel}>ADDRESS</Text>
            <Text style={styles.fieldValue}>{data.address || "-"}</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridColLeft}>
              <Text style={styles.fieldLabel}>USER NAME</Text>
              <Text style={styles.fieldValue}>{data.userName || "-"}</Text>
            </View>
            <View style={styles.gridColRight}>
              <Text style={styles.fieldLabel}>ENGINEER NAME</Text>
              <Text style={styles.fieldValue}>{data.engineerName || "-"}</Text>
            </View>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridColLeft}>
              <Text style={styles.fieldLabel}>DATE &amp; TIME (START)</Text>
              <Text style={styles.fieldValue}>
                {data.dateStart ? formatDate(data.dateStart) + " " + formatTime(data.dateStart) : "-"}
              </Text>
            </View>
            <View style={styles.gridColRight}>
              <Text style={styles.fieldLabel}>DATE &amp; TIME (END)</Text>
              <Text style={styles.fieldValue}>
                {data.dateEnd ? formatDate(data.dateEnd) + " " + formatTime(data.dateEnd) : "-"}
              </Text>
            </View>
          </View>
          {/* ─── SECTION 2: DEVICE DETAIL ─── */}
          <View style={styles.sectionSpacer} />
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>DEVICE DETAIL</Text>
          </View>

          <View style={styles.fieldBoxFull}>
            <Text style={styles.fieldLabel}>DEVICE INFO</Text>
            <Text style={styles.fieldValue}>{buildDeviceDetailText(data.deviceDetail)}</Text>
          </View>

          <View style={styles.fieldBoxFull}>
            <Text style={styles.fieldLabel}>DEVICE PHOTOS</Text>
            <View style={styles.photoGrid}>
              {data.devicePhotos.length > 0
                ? data.devicePhotos.map((src, i) => (
                    <View key={i} style={styles.photoBox}>
                      <Image src={src} style={styles.photoImage} />
                    </View>
                  ))
                : Array.from({ length: 2 }).map((_, i) => (
                    <View key={i} style={styles.photoPlaceholder}>
                      <Text style={styles.photoPlaceholderText}>Foto Device</Text>
                    </View>
                  ))}
            </View>
          </View>
          {/* ─── SECTION 3: ISSUE & RESOLUTION ─── */}
          <View style={styles.sectionSpacer} />
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>ISSUE &amp; RESOLUTION</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.coloredBoxLeft}>
              <View style={styles.coloredBoxHeader}>
                <Text style={styles.coloredBoxHeaderText}>ISSUE DETAILS</Text>
              </View>
              <View style={styles.coloredBoxBody}>
                <Text style={styles.fieldValue}>{data.issueDetails || "-"}</Text>
              </View>
            </View>
            <View style={styles.coloredBoxRight}>
              <View style={styles.coloredBoxHeader}>
                <Text style={styles.coloredBoxHeaderText}>RESOLUTION</Text>
              </View>
              <View style={styles.coloredBoxBody}>
                <Text style={styles.fieldValue}>{data.resolution || "-"}</Text>
              </View>
            </View>
          </View>
          {/* ─── SECTION 4: TANDA TANGAN ─── */}
          <View style={styles.sectionSpacer} />
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>TANDA TANGAN</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.signatureBoxLeft}>
              <View style={styles.sigHeader}>
                <Text style={styles.sigHeaderText}>ENGINEER</Text>
              </View>
              <View style={styles.sigBody}>
                {data.signatureEngineer ? (
                  <Image src={data.signatureEngineer} style={styles.sigImage} />
                ) : (
                  <View style={styles.sigEmptyBox}>
                    <Text style={styles.sigEmptyText}>Signature</Text>
                  </View>
                )}
                <View style={styles.sigLine} />
                <Text style={styles.sigName}>{data.engineerName || ""}</Text>
                <Text style={styles.sigDate}>{sigDate}</Text>
              </View>
            </View>
            <View style={styles.signatureBoxRight}>
              <View style={styles.sigHeader}>
                <Text style={styles.sigHeaderText}>USER / CUSTOMER</Text>
              </View>
              <View style={styles.sigBody}>
                {data.signatureUser ? (
                  <Image src={data.signatureUser} style={styles.sigImage} />
                ) : (
                  <View style={styles.sigEmptyBox}>
                    <Text style={styles.sigEmptyText}>Signature</Text>
                  </View>
                )}
                <View style={styles.sigLine} />
                <Text style={styles.sigName}>{data.userName || ""}</Text>
                <Text style={styles.sigDate}>{sigDate}</Text>
              </View>
            </View>
          </View>

          {/* ─── FOOTER ─── */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>{data.companyName} — Managed Service Report</Text>
          </View>

        </View>
      </Page>
    </Document>
  );
}
