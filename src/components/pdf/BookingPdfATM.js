import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Image,
    Svg,
    Defs,
    LinearGradient,
    Stop,
    Rect,
} from "@react-pdf/renderer";
import "./fonts";
import { formatMoney } from "@/utils/pricing";

const styles = StyleSheet.create({
    page: {
        padding: 0,
        position: "relative",
        fontFamily: "Inter",
        paddingBottom: 130,
        paddingRight: 32,
    },
    headerWrapper: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        paddingRight: 24,
        marginBottom: 6
    },
    headerImg: {
        width: 250,
        height: 100,
        marginLeft: -3,
        objectFit: "cover",
    },
    headerTitle: {
        marginTop: 30,
        fontSize: 8,
        backgroundColor: "#000000",
        color: "#fff",
        padding: 10,
        borderRadius: 6
    },
    folioWrapper: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "start",
        paddingRight: 24,
        gap: 8
    },
    titleFolio: {
        fontSize: 14,
        fontWeight: 700
    },
    subtitleFolio: {
        fontSize: 11,
        fontWeight: 700,
        marginTop: 5
    },
    folio: {
        fontSize: 11,
        fontWeight: 700,
        marginTop: 5,
        backgroundColor: "#0a162e",
        color: "#c1ff72",
        padding: 5,
        borderRadius: 4
    },
    footerWrapper: {
        position: "absolute",
        bottom: -75,
        left: 0,
        right: -10,
    },
    footerImg: {
        width: "100%",
        height: 180,
        objectFit: "cover",
    },
    agency: {
        position: "absolute",
        bottom: 20,
        left: 32,
        right: 55,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        color: "rgba(64, 64, 64, 0.8)",
        fontWeight: 500,
    },
    agencyFooter: {
        width: 90,
        height: 90
    },
    agencyInfo: {
        flexDirection: "row",
        gap: 4,
        alignItems: "center"
    },
    agencyIcon: {
        width: 10,
        height: 10
    },
    agencyContainer: {
        flexDirection: "column",
        gap: 3,
        fontSize: 8,
        fontWeight: 300,
        color: "#1f1f1f",
    },
    watermark: {
        position: "absolute",
        top: 271,
        left: 147,
        width: 300,
        height: 300,
        objectFit: "contain",
        opacity: 1,
    },




    dataRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 4,
    },
    dataCol: {
        flex: 1,
    },

    dataTitle: {
        fontSize: 8,
        color: "#1f1f1f",
        fontWeight: 600,
        textTransform: "uppercase",
        marginBottom: 1,
    },
    dataDesc: {
        fontSize: 8,
        color: "#1f1f1f",
        fontWeight: 300
    },
    habStyled: {
        color: "#09489a",
        fontSize: 10,
        fontWeight: 600,
        textTransform: "uppercase",
        marginTop: 6,
    },

    serviceBadge: {
        width: 80,
        height: 30,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: 8,
        gap: 8,
        marginLeft: 32,
        marginTop: 5,
    },
    serviceBadgeBg: {
        position: "absolute",
        top: 0,
        left: 0,
    },
    serviceIcon: {
        width: 18,
        height: 18,
        objectFit: "contain",
    },
    titleService: {
        fontSize: 10,
        color: "#fff",
        fontWeight: 700,
        letterSpacing: 0.8,
    },
    infoWrapper: {
        marginLeft: 32,
        borderWidth: 1,
        borderStyle: "dashed",
        borderRadius: 8,
        padding: 10,
    },
    pageNumber: {
        position: "absolute",
        top: 718,
        left: 0,
        right: 0,
        textAlign: "center",
        fontSize: 8,
        color: "#1f1f1f",
    },

    conditions: {
        fontStyle: "italic",
        fontWeight: 500,
        fontSize: 8,
        color: "#227cf2",
        textAlign: "center",
        paddingHorizontal: 32,
        paddingTop: 16,
    },
    termsWrapper: {
        marginTop: 24,
        paddingLeft: 32,
    },
    termsTitle: {
        fontWeight: 700,
        fontSize: 10,
        color: "#227cf2",
        textAlign: "left",
    },
    terms: {
        fontStyle: "italic",
        fontWeight: 500,
        fontSize: 8,
        color: "#227cf2",
        textAlign: "justify",
        paddingTop: 8,
        lineHeight: 0.8,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "start",
        marginBottom: 10,
        gap: 32
    },
});

const TIPO_HOSPEDAJE = "1";
const TIPO_VUELOS = "6";
const TIPO_TRASLADO = "2";
const TIPO_GRUPOS = "3";
const TIPO_TOUR = "5";
const TIPO_OTROS = "10";

const SERVICE_THEMES = [
    { id: "gradAzul", from: "#006efc", to: "#56c2ff", border: "#227cf2", bg: "rgba(34, 124, 242, 0.04)" },
    { id: "gradVerde", from: "#4caf0a", to: "#95d62f", border: "#75bf06", bg: "rgba(117, 191, 6, 0.04)" },
];

const SERVICE_META = {
    [TIPO_HOSPEDAJE]: { icon: "/pdf/cama.png", label: "HOTEL" },
    [TIPO_VUELOS]: { icon: "/pdf/avion.png", label: "VUELOS" },
    [TIPO_TRASLADO]: { icon: "/pdf/camioneta.png", label: "TRASLADO" },
    [TIPO_TOUR]: { icon: "/pdf/mapa.png", label: "TOUR" },
    [TIPO_GRUPOS]: { icon: "/pdf/grupo.png", label: "GRUPOS" },
    [TIPO_OTROS]: { icon: "/pdf/otros.png", label: "OTROS" },
};

function ServiceHeader({ theme, icon, label }) {
    return (
        <View style={styles.serviceBadge}>
            <Svg width={100} height={30} style={styles.serviceBadgeBg}>
                <Defs>
                    <LinearGradient id={theme.id} x1="0" y1="0" x2="1" y2="0">
                        <Stop offset="0" stopColor={theme.from} />
                        <Stop offset="1" stopColor={theme.to} />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="30" rx="8" ry="8" fill={`url('#${theme.id}')`} />
            </Svg>
            <Image src={icon} style={styles.serviceIcon} />
            <Text style={styles.titleService}>{label}</Text>
        </View>
    );
}

function parseDesglose(servicio) {
    if (!servicio?.desglose) return {};
    return typeof servicio.desglose === "string"
        ? JSON.parse(servicio.desglose)
        : servicio.desglose;
}

function parseLocalDate(dateString) {
    if (!dateString || dateString === "0000-00-00") return null;

    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function formatShortDate(date) {
    const d = parseLocalDate(date);

    if (!d) return "-";

    return d
        .toLocaleDateString("es-MX", {
            day: "numeric",
            month: "short",
            year: "numeric",
        })
        .replace(".", "");
}

function formatDiaMesAnio(fecha) {
    const { dia, mes, año } = fecha || {};
    if (!dia || !mes || !año) return "-";

    const date = new Date(Number(año), Number(mes) - 1, Number(dia));
    if (isNaN(date.getTime())) return "-";

    return date
        .toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })
        .replace(".", "");
}

function calcNoches(inicio, fin) {
    const a = parseLocalDate(inicio);
    const b = parseLocalDate(fin);
    if (!a || !b) return null;
    const noches = Math.round((b - a) / (1000 * 60 * 60 * 24));
    return noches > 0 ? noches : null;
}

function limpiarTerminos(texto) {
    if (!texto) return "";
    const str = Array.isArray(texto) ? texto.join("\n") : String(texto);
    return str
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|h[1-6])>/gi, "\n")
        .replace(/<li[^>]*>/gi, "• ")
        .replace(/<\/li>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

export default function BookingPdf({ venta, terminos, promesas }) {
    const servicios = (venta.ventasServicioses || [])
        .map((s) => ({
            ...s,
            desglose: parseDesglose(s),
        }))
        .filter((s) => SERVICE_META[String(s.id_tipo_servicio)]);

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <Image
                    src="/pdf/formato_de_reserva/marca-agua.png"
                    style={styles.watermark}
                    fixed
                />


                <View style={styles.headerWrapper} fixed>
                    <Image
                        src="/pdf/formato_de_reserva/header-logo.jpg"
                        style={styles.headerImg}
                    />
                    <View style={styles.headerTitle}>
                        <Text style={styles.titleFolio}>FORMATO DE RESERVA</Text>
                        <View style={styles.folioWrapper}>
                            <Text style={styles.subtitleFolio}>Folio</Text>
                            <Text style={styles.folio}>#{venta.folio}</Text>
                        </View>
                    </View>
                </View>


                <View>
                    {servicios.map((servicio, idx) => {
                        const theme = SERVICE_THEMES[idx % SERVICE_THEMES.length];
                        const meta = SERVICE_META[String(servicio.id_tipo_servicio)];
                        const wrapperStyle = [
                            styles.infoWrapper,
                            { backgroundColor: theme.bg, borderColor: theme.border },
                        ];

                        const esHospedaje = String(servicio.id_tipo_servicio) === TIPO_HOSPEDAJE;
                        const esVuelos = String(servicio.id_tipo_servicio) === TIPO_VUELOS;
                        const esTraslado = String(servicio.id_tipo_servicio) === TIPO_TRASLADO;
                        const esGrupos = String(servicio.id_tipo_servicio) === TIPO_GRUPOS;
                        const esTour = String(servicio.id_tipo_servicio) === TIPO_TOUR;
                        const esOtros = String(servicio.id_tipo_servicio) === TIPO_OTROS;
                        const d = servicio.desglose;

                        return (
                            <View key={servicio.id_ventaservicio ?? idx}>
                                {esHospedaje && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>NOMBRE</Text>
                                                    <Text style={styles.dataDesc}>{d.hotel}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>DESTINO</Text>
                                                    <Text style={styles.dataDesc}>{d.destino}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>FECHA DE SERVICIO</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                            </View>

                                            <Text style={styles.habStyled} minPresenceAhead={60}>Habitaciones</Text>

                                            {(d.habitaciones && d.habitaciones.length > 0) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "10%" }}>
                                                        <Text style={styles.dataTitle}>No. Hab.</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataTitle}>Ocupación</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Tipo de cama</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Tipo de habitación</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Plan</Text>
                                                    </View>
                                                </View>
                                            )}

                                            {(d.habitaciones || []).map((habitacion, index) => (
                                                <View key={index} style={styles.dataRow}>
                                                    <View style={{ width: "10%" }}>
                                                        <Text style={styles.dataDesc}>{index + 1}</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>{habitacion.ocupacion}</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{habitacion.tipo_cama}</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{habitacion.tipo_habitacion}</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{habitacion.plan?.toUpperCase()}</Text>
                                                    </View>
                                                </View>
                                            ))}

                                            <Text style={styles.habStyled} minPresenceAhead={60}>DATOS DE PASAJEROS</Text>

                                            {(d.habitaciones && d.habitaciones.length > 0) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "35%" }}>
                                                        <Text style={styles.dataTitle}>Nombre Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Tipo Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Edad</Text>
                                                    </View>
                                                    <View style={{ width: "25%" }}>
                                                        <Text style={styles.dataTitle}>Habitación</Text>
                                                    </View>
                                                </View>
                                            )}

                                            {(d.habitaciones || []).map((hab, habIndex) => (
                                                <View key={habIndex}>

                                                    {hab.pasajeros?.adultos?.map((pasajero, pIndex) => (
                                                        <View key={`adulto-${habIndex}-${pIndex}`} style={styles.dataRow}>
                                                            <View style={{ width: "35%" }}>
                                                                <Text style={styles.dataDesc}>
                                                                    {`${pasajero.nombre} ${pasajero.apellidos}`}
                                                                </Text>
                                                            </View>
                                                            <View style={{ width: "20%" }}>
                                                                <Text style={styles.dataDesc}>Adulto</Text>
                                                            </View>
                                                            <View style={{ width: "20%" }}>
                                                                <Text style={styles.dataDesc}>-</Text>
                                                            </View>
                                                            <View style={{ width: "25%" }}>
                                                                <Text style={styles.dataDesc}>{hab.tipo_habitacion}</Text>
                                                            </View>
                                                        </View>
                                                    ))}

                                                    {hab.pasajeros?.menores?.map((pasajero, pIndex) => (
                                                        <View key={`menor-${habIndex}-${pIndex}`} style={styles.dataRow}>
                                                            <View style={{ width: "35%" }}>
                                                                <Text style={styles.dataDesc}>
                                                                    {`${pasajero.nombre} ${pasajero.apellidos}`}
                                                                </Text>
                                                            </View>
                                                            <View style={{ width: "20%" }}>
                                                                <Text style={styles.dataDesc}>Menor</Text>
                                                            </View>
                                                            <View style={{ width: "20%" }}>
                                                                <Text style={styles.dataDesc}>{pasajero.edad}</Text>
                                                            </View>
                                                            <View style={{ width: "25%" }}>
                                                                <Text style={styles.dataDesc}>{hab.tipo_habitacion}</Text>
                                                            </View>
                                                        </View>
                                                    ))}

                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {esVuelos && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>ORIGEN</Text>
                                                    <Text style={styles.dataDesc}>{d.origen}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>DESTINO</Text>
                                                    <Text style={styles.dataDesc}>{d.destino}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>AEROLINEA</Text>
                                                    <Text style={styles.dataDesc}>{d.aerolinea || "-"}</Text>
                                                </View>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>FECHA DE SERVICIO</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>SALIDA ORIGEN</Text>
                                                    <Text style={styles.dataDesc}>{d.salida_origen || "-"}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>LLEGADA DESTINO</Text>
                                                    <Text style={styles.dataDesc}>{d.llegada_destino || "-"}</Text>
                                                </View>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}> </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>LLEGADA ORIGEN</Text>
                                                    <Text style={styles.dataDesc}>{d.llegada_origen || "-"}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>SALIDA DESTINO</Text>
                                                    <Text style={styles.dataDesc}>{d.salida_destino || "-"}</Text>
                                                </View>
                                            </View>

                                            {!!Number(d.escala) && (d.escalas_origen?.length > 0 || d.escalas_destino?.length > 0) && (
                                                <>
                                                    {d.escalas_origen?.length > 0 && (
                                                        <>
                                                            <Text style={styles.habStyled} minPresenceAhead={60}>Escalas (ida)</Text>
                                                            {d.escalas_origen.map((escala, eIndex) => (
                                                                <View key={`escala-origen-${eIndex}`} style={styles.dataRow}>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Ciudad</Text>
                                                                        <Text style={styles.dataDesc}>{escala.ciudad || "-"}</Text>
                                                                    </View>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Llegada</Text>
                                                                        <Text style={styles.dataDesc}>
                                                                            {formatShortDate(escala.fecha_llegada)} {escala.hora_llegada || ""}
                                                                        </Text>
                                                                    </View>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Salida</Text>
                                                                        <Text style={styles.dataDesc}>
                                                                            {formatShortDate(escala.fecha_salida)} {escala.hora_salida || ""}
                                                                        </Text>
                                                                    </View>
                                                                </View>
                                                            ))}
                                                        </>
                                                    )}

                                                    {d.escalas_destino?.length > 0 && (
                                                        <>
                                                            <Text style={styles.habStyled} minPresenceAhead={60}>Escalas (regreso)</Text>
                                                            {d.escalas_destino.map((escala, eIndex) => (
                                                                <View key={`escala-destino-${eIndex}`} style={styles.dataRow}>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Ciudad</Text>
                                                                        <Text style={styles.dataDesc}>{escala.ciudad || "-"}</Text>
                                                                    </View>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Llegada</Text>
                                                                        <Text style={styles.dataDesc}>
                                                                            {formatShortDate(escala.fecha_llegada)} {escala.hora_llegada || ""}
                                                                        </Text>
                                                                    </View>
                                                                    <View style={{ width: "25%" }}>
                                                                        <Text style={styles.dataTitle}>Salida</Text>
                                                                        <Text style={styles.dataDesc}>
                                                                            {formatShortDate(escala.fecha_salida)} {escala.hora_salida || ""}
                                                                        </Text>
                                                                    </View>
                                                                </View>
                                                            ))}
                                                        </>
                                                    )}
                                                </>
                                            )}

                                            <Text style={styles.habStyled} minPresenceAhead={60}>DATOS DE PASAJEROS</Text>

                                            {d.pasajeros?.adultos?.length > 0 && (
                                                <>
                                                    <View style={styles.dataRow}>
                                                        <View style={{ width: d.internacional ? "30%" : "50%" }}>
                                                            <Text style={styles.dataTitle}>Nombre Pasajero</Text>
                                                        </View>
                                                        <View style={{ width: d.internacional ? "15%" : "25%" }}>
                                                            <Text style={styles.dataTitle}>Tipo Pasajero</Text>
                                                        </View>
                                                        <View style={{ width: d.internacional ? "20%" : "25%" }}>
                                                            <Text style={styles.dataTitle}>Fecha nacimiento</Text>
                                                        </View>
                                                        {!!Number(d.internacional) && (
                                                            <>
                                                                <View style={{ width: "17%" }}>
                                                                    <Text style={styles.dataTitle}>No. Pasaporte</Text>
                                                                </View>
                                                                <View style={{ width: "17%" }}>
                                                                    <Text style={styles.dataTitle}>No. Visa</Text>
                                                                </View>
                                                            </>
                                                        )}
                                                    </View>

                                                    {d.pasajeros.adultos.map((pasajero, pIndex) => (
                                                        <View key={`adulto-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                            <View style={{ width: d.internacional ? "30%" : "50%" }}>
                                                                <Text style={styles.dataDesc}>{`${pasajero.nombre} ${pasajero.apellidos}`}</Text>
                                                            </View>
                                                            <View style={{ width: d.internacional ? "15%" : "25%" }}>
                                                                <Text style={styles.dataDesc}>Adulto</Text>
                                                            </View>
                                                            <View style={{ width: d.internacional ? "20%" : "25%" }}>
                                                                <Text style={styles.dataDesc}>{formatDiaMesAnio(pasajero.fecha_nacimiento)}</Text>
                                                            </View>
                                                            {!!Number(d.internacional) && (
                                                                <>
                                                                    <View style={{ width: "17%" }}>
                                                                        <Text style={styles.dataDesc}>{pasajero.no_pasaporte || "-"}</Text>
                                                                    </View>
                                                                    <View style={{ width: "17%" }}>
                                                                        <Text style={styles.dataDesc}>{pasajero.no_visa || "-"}</Text>
                                                                    </View>
                                                                </>
                                                            )}
                                                        </View>
                                                    ))}
                                                </>
                                            )}
                                        </View>
                                    </View>
                                )}

                                {esTraslado && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Origen</Text>
                                                    <Text style={styles.dataDesc}>{d.origen}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>DESTINO</Text>
                                                    <Text style={styles.dataDesc}>{d.destino}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>FECHA DE SERVICIO</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={styles.dataRow}>
                                                <View style={{ width: "100%" }}>
                                                    <Text style={styles.dataTitle}>Salida origen</Text>
                                                    <Text style={styles.dataDesc}>{d.salida_origen || "-"}</Text>
                                                </View>

                                                {!!Number(d.redondo) && (
                                                    <>
                                                        <View style={{ width: "100%" }}>
                                                            <Text style={styles.dataTitle}>Llegada destino</Text>
                                                            <Text style={styles.dataDesc}>{d.llegada_destino || "-"}</Text>
                                                        </View>

                                                        <View style={{ width: "100%" }}>
                                                            <Text style={styles.dataTitle}>Salida destino</Text>
                                                            <Text style={styles.dataDesc}>{d.salida_destino || "-"}</Text>
                                                        </View>
                                                    </>
                                                )}
                                            </View>

                                            {!!Number(d.redondo) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "100%" }}>
                                                        <Text style={styles.dataTitle}>Llegada origen</Text>
                                                        <Text style={styles.dataDesc}>{d.llegada_origen || "-"}</Text>
                                                    </View>
                                                    <View style={{ width: "100%" }}>
                                                        <Text style={styles.dataTitle}>Recogida hotel</Text>
                                                        <Text style={styles.dataDesc}>{d.recogida_hotel || "-"}</Text>
                                                    </View>
                                                    <View style={{ width: "100%" }} />
                                                </View>
                                            )}

                                            <Text style={styles.habStyled} minPresenceAhead={60}>DATOS DE PASAJEROS</Text>

                                            {d.pasajeros && (d.pasajeros.adultos?.length > 0 || d.pasajeros.menores?.length > 0) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataTitle}>Nombre Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataTitle}>Tipo Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Edad</Text>
                                                    </View>
                                                </View>
                                            )}

                                            {d.pasajeros?.adultos?.map((pasajero, pIndex) => (
                                                <View key={`adulto-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>
                                                            {`${pasajero.nombre} ${pasajero.apellidos}`}
                                                        </Text>
                                                    </View>

                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Adulto</Text>
                                                    </View>

                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>-</Text>
                                                    </View>
                                                </View>
                                            ))}

                                            {d.pasajeros?.menores?.map((pasajero, pIndex) => (
                                                <View key={`menor-${pIndex}`} style={styles.dataRow}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>
                                                            {`${pasajero.nombre} ${pasajero.apellidos}`}
                                                        </Text>
                                                    </View>

                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Menor</Text>
                                                    </View>

                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{pasajero.edad}</Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {esTour && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>
                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Descripción</Text>
                                                    <Text style={styles.dataDesc}>{servicio.descripcion}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Fecha de servicio</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                            </View>

                                            <Text style={styles.habStyled} minPresenceAhead={60}>DATOS DE PASAJEROS</Text>

                                            {d.pasajeros && (d.pasajeros.adultos?.length > 0 || d.pasajeros.menores?.length > 0) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataTitle}>Nombre Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataTitle}>Tipo Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Edad</Text>
                                                    </View>
                                                </View>
                                            )}

                                            {d.pasajeros?.adultos?.map((pasajero, pIndex) => (
                                                <View key={`adulto-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>{`${pasajero.nombre} ${pasajero.apellidos}`}</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Adulto</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>-</Text>
                                                    </View>
                                                </View>
                                            ))}

                                            {d.pasajeros?.menores?.map((pasajero, pIndex) => (
                                                <View key={`menor-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>{`${pasajero.nombre} ${pasajero.apellidos}`}</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Menor</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{pasajero.edad}</Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {esGrupos && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>

                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Evento</Text>
                                                    <Text style={styles.dataDesc}>{d.evento || "-"}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Fecha del evento</Text>
                                                    <Text style={styles.dataDesc}>{formatShortDate(d.fecha_evento)}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Fecha de servicio</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>No. de habitaciones</Text>
                                                    <Text style={styles.dataDesc}>{d.no_hab || "-"}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Tipo de habitación</Text>
                                                    <Text style={styles.dataDesc}>{d.tipo_hab || "-"}</Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Noches</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {calcNoches(servicio.inicio_servicio, servicio.fin_servicio) ?? "-"}
                                                    </Text>
                                                </View>
                                            </View>

                                            {!!servicio.descripcion && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataTitle}>Descripción</Text>
                                                        <Text style={styles.dataDesc}>{servicio.descripcion}</Text>
                                                    </View>
                                                    <View style={{ width: "70%" }}>
                                                        <Text style={styles.dataTitle}>Hotel</Text>
                                                        <Text style={styles.dataDesc}>{d.hotel || "-"}</Text>
                                                    </View>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )}

                                {esOtros && (
                                    <View style={{ marginTop: 12 }}>
                                        <ServiceHeader theme={theme} icon={meta.icon} label={meta.label} />
                                        <View style={wrapperStyle}>
                                            <View style={{ marginBottom: 2 }}>
                                                <Text style={styles.dataTitle}>FECHA LÍMITE DE PAGO CLIENTE</Text>
                                                <Text style={styles.dataDesc}>{formatShortDate(servicio.limite_cliente)}</Text>
                                            </View>

                                            <View style={styles.dataRow}>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Fecha de servicio</Text>
                                                    <Text style={styles.dataDesc}>
                                                        {formatShortDate(servicio.inicio_servicio)}
                                                        {servicio.fin_servicio &&
                                                            servicio.fin_servicio !== "0000-00-00" &&
                                                            ` - ${formatShortDate(servicio.fin_servicio)}`}
                                                    </Text>
                                                </View>
                                                <View style={styles.dataCol}>
                                                    <Text style={styles.dataTitle}>Descripción</Text>
                                                    <Text style={styles.dataDesc}>{servicio.descripcion}</Text>
                                                </View>
                                            </View>

                                            <Text style={styles.habStyled} minPresenceAhead={60}>DATOS DE PASAJEROS</Text>

                                            {d.pasajeros && (d.pasajeros.adultos?.length > 0 || d.pasajeros.menores?.length > 0) && (
                                                <View style={styles.dataRow}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataTitle}>Nombre Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataTitle}>Tipo Pasajero</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataTitle}>Edad</Text>
                                                    </View>
                                                </View>
                                            )}

                                            {d.pasajeros?.adultos?.map((pasajero, pIndex) => (
                                                <View key={`adulto-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>{`${pasajero.nombre} ${pasajero.apellidos}`}</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Adulto</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>-</Text>
                                                    </View>
                                                </View>
                                            ))}

                                            {d.pasajeros?.menores?.map((pasajero, pIndex) => (
                                                <View key={`menor-${pIndex}`} style={styles.dataRow} wrap={false}>
                                                    <View style={{ width: "50%" }}>
                                                        <Text style={styles.dataDesc}>{`${pasajero.nombre} ${pasajero.apellidos}`}</Text>
                                                    </View>
                                                    <View style={{ width: "30%" }}>
                                                        <Text style={styles.dataDesc}>Menor</Text>
                                                    </View>
                                                    <View style={{ width: "20%" }}>
                                                        <Text style={styles.dataDesc}>{pasajero.edad}</Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}


                            </View>
                        );
                    })}

                    <Text style={styles.conditions}>NOTA: EL CLIENTE ACEPTA LAS CONDICIONES Y POLÍTICAS DE CANCELACIÓN Y ACLARACIONES DE ESTA AGENCIA Y/O DEL OPERADOR. CUALQUIER CAMBIO O CANCELACIÓN GENERARÁ UN CARGO MÍNIMO POR PASAJERO.</Text>
                </View>

                {!!terminos && (
                    <View style={styles.termsWrapper}>
                        <Text style={styles.termsTitle} minPresenceAhead={40}>TÉRMINOS Y CONDICIONES</Text>
                        <Text style={styles.terms}>{limpiarTerminos(terminos)}</Text>
                    </View>
                )}

                <View style={styles.footerWrapper} fixed>
                    <Image
                        src="/pdf/formato_de_reserva/footer-logo.png"
                        style={styles.footerImg}
                    />
                </View>

                <Text
                    style={styles.pageNumber}
                    render={({ pageNumber, totalPages }) =>
                        `Página ${pageNumber} de ${totalPages}`
                    }
                    fixed
                />
                <View style={styles.agency} fixed>
                    <View style={styles.agencyContainer}>
                        <View style={styles.agencyInfo}>
                            <Image src="/pdf/location.png" style={styles.agencyIcon} />
                            <Text>{venta.idAgencia.direccion}</Text>
                        </View>
                        <View style={styles.agencyInfo}>
                            <Image src="/pdf/email.png" style={styles.agencyIcon} />
                            <Text>{venta.idAgencia.correo}</Text>
                        </View>
                        <View style={styles.agencyInfo}>
                            <Image src="/pdf/phone-call.png" style={styles.agencyIcon} />
                            <Text>{venta.idAgencia.telefono}</Text>
                        </View>
                    </View>
                    <Image
                        src="/pdf/formato_de_reserva/1616viajemosjuntos.png"
                        style={styles.agencyFooter}
                    />
                </View>
            </Page>
        </Document>
    );
}