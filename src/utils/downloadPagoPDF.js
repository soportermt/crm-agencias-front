export async function generatePagoPdfBlob({ pagos, venta, agencia, promesas }) {
    const [{ pdf }, { default: PagoPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/pdf/PagoPDF"),
    ]);

    return pdf(
        <PagoPDF pagos={pagos} venta={venta} agencia={agencia} promesas={promesas} />
    ).toBlob();
}

export async function downloadPagoPDF({ pagos, venta, agencia, promesas }) {
    const blob = await generatePagoPdfBlob({ pagos, venta, agencia, promesas });

    const nombreArchivo = String(venta?.folio || venta?.id_venta || "venta")
        .replace(/[^\w-]+/g, "_");

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recibo-pagos-${nombreArchivo}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
