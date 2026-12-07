# Fotos reales del catálogo — Wine & Spirits primero

Regla: solo fotos que tomamos nosotros o que alguien con derechos nos autoriza **por escrito**.
Nunca fotos copiadas de otras tiendas (incluida deliverycabo.com), de Google Imágenes ni de sitios de marcas sin permiso.
Mientras un producto no tenga foto, se ve con su tarjeta ilustrada.

## Lista de fotos

`docs/catalog/photo-shotlist-liquor.csv`: 1,644 productos de Wine & Spirits, por categoría, con el
nombre de archivo que debe llevar cada foto (`COD-21827.jpg`). Se regenera con:

```
npm run photos -- list liquor
```

(sirve para cualquier departamento: `pharmacy`, `groceries`, `celebrations`, `home`).

## Tres caminos (se pueden combinar)

| Camino | Costo | `--rights` | Qué hace falta |
|---|---|---|---|
| 1. Fotos propias (cuando llega el producto o en el proveedor) | Tiempo | `own_photo` | Teléfono, fondo blanco, buena luz |
| 2. Paquete de imágenes del distribuidor/proveedor | Normalmente sin costo | `supplier_licensed` | Permiso por escrito del proveedor |
| 3. Imágenes oficiales de la marca/fabricante | Normalmente sin costo | `manufacturer_licensed` | Permiso por escrito de la marca o su distribuidor oficial |

Un banco de imágenes de pago (`stock_licensed`) también es posible, pero compromete dinero: requiere autorización.

## Cómo tomar las fotos (camino 1)

- Una botella por foto, de frente, etiqueta derecha y legible, botella completa (tapa a base).
- Fondo blanco liso (cartulina blanca o caja de luz), sin reflejos fuertes ni dedos.
- Luz de ventana o dos lámparas a los lados; sin flash directo.
- Al menos 1200 px en el lado largo (cualquier teléfono actual sirve).
- iPhone: Ajustes → Cámara → Formatos → "Más compatible" (JPG, no HEIC).
- Nombre del archivo = SKU de la lista (`COD-21827.jpg`). También acepta el slug o el id.

## Publicar las fotos

```
npm run photos -- add <carpeta>                    # vista previa: qué archivo va a qué producto
npm run photos -- add <carpeta> --apply            # procesa y asigna (fotos propias)
npm run photos -- add <carpeta> --rights supplier_licensed --source "Nombre del proveedor" --apply
```

El script endereza la foto, recorta el fondo, la centra en un cuadrado blanco de 1200×1200,
la guarda en `public/photos/products/<id>.webp` y anota en el catálogo quién tiene los derechos.
Después: rama + PR, revisar el preview de Vercel, y se fusiona.

## Mensaje para pedir permiso de imágenes (borrador, no enviado)

> Asunto: Permiso para usar imágenes de producto — Cabo On Demand
>
> Hola, [nombre]:
>
> Somos Cabo On Demand (caboondemand.com), servicio de entrega a domicilio en Los Cabos.
> Queremos ofrecer en nuestra tienda en línea los productos que manejan ustedes
> ([marcas / categorías]).
>
> ¿Nos podrían compartir su paquete de imágenes de producto (fotos de botella sobre fondo
> blanco) y confirmarnos por escrito que podemos usarlas en nuestro sitio web y redes para
> vender esos productos? Mencionaremos la fuente si así lo prefieren.
>
> Si además nos comparten su lista de precios para comercio y condiciones de entrega en
> Los Cabos, la revisamos para hacer pedido.
>
> Gracias,
> [nombre] — Cabo On Demand

Guarda la respuesta por escrito (correo) como comprobante del permiso; el nombre del proveedor va en `--source`.
