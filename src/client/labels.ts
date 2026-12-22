import { withKnobsLabels } from '@miorin/dsh-plugin-knobs-ui'
import type { ImageRejection } from './image.js'

export const NS = 'dsh-sidebar-brand'

type OwnLabel =
  | 'sectionTitle'
  | 'image'
  | 'hint'
  | 'choose'
  | 'replace'
  | 'preview'
  | 'clear'
  | ImageRejection
  | 'saveError'

export const LABELS = withKnobsLabels({
  en: {
    sectionTitle: 'Sidebar brand',
    image: 'Brand image',
    hint: 'Choose a local image up to 1 MiB. Without an image, the brand is hidden.',
    choose: 'Choose image',
    replace: 'Replace',
    preview: 'Current preview',
    clear: 'Remove image',
    unsupportedType: 'This file format is not supported. Choose a PNG, JPEG, WebP, SVG, GIF or AVIF image.',
    tooLarge: 'This image is larger than 1 MiB. Choose a smaller image.',
    unreadable: 'This image could not be opened. The file may be damaged. Choose another image.',
    saveError: 'The browser could not save the image preference.',
  },
  zh: {
    sectionTitle: '侧栏品牌',
    image: '品牌图片',
    hint: '选择不超过 1 MiB 的本地图片。未选择图片时隐藏品牌。',
    choose: '选择图片',
    replace: '更换图片',
    preview: '当前预览',
    clear: '移除图片',
    unsupportedType: '不支持这种文件格式。请选择 PNG、JPEG、WebP、SVG、GIF 或 AVIF 图片。',
    tooLarge: '图片超过 1 MiB。请选择更小的图片。',
    unreadable: '无法打开这张图片，文件可能已损坏。请换一张图片。',
    saveError: '浏览器无法保存图片设置。',
  },
  ja: {
    sectionTitle: 'サイドバーのブランド',
    image: 'ブランド画像',
    hint: '1 MiB 以下のローカル画像を選択してください。画像がなければブランドを非表示にします。',
    choose: '画像を選択',
    replace: '画像を変更',
    preview: '現在のプレビュー',
    clear: '画像を削除',
    unsupportedType: 'このファイル形式には対応していません。PNG、JPEG、WebP、SVG、GIF、AVIF の画像を選択してください。',
    tooLarge: '画像が 1 MiB を超えています。より小さい画像を選択してください。',
    unreadable: 'この画像を開けませんでした。ファイルが破損している可能性があります。別の画像を選択してください。',
    saveError: 'ブラウザーに画像設定を保存できませんでした。',
  },
  de: {
    sectionTitle: 'Seitenleistenmarke',
    image: 'Markenbild',
    hint: 'Wählen Sie ein lokales Bild bis 1 MiB. Ohne Bild wird die Marke ausgeblendet.',
    choose: 'Bild wählen',
    replace: 'Ersetzen',
    preview: 'Aktuelle Vorschau',
    clear: 'Bild entfernen',
    unsupportedType: 'Dieses Dateiformat wird nicht unterstützt. Wählen Sie ein PNG-, JPEG-, WebP-, SVG-, GIF- oder AVIF-Bild.',
    tooLarge: 'Dieses Bild ist größer als 1 MiB. Wählen Sie ein kleineres Bild.',
    unreadable: 'Dieses Bild konnte nicht geöffnet werden. Die Datei ist möglicherweise beschädigt. Wählen Sie ein anderes Bild.',
    saveError: 'Der Browser konnte die Bildeinstellung nicht speichern.',
  },
  es: {
    sectionTitle: 'Marca de la barra lateral',
    image: 'Imagen de marca',
    hint: 'Elija una imagen local de hasta 1 MiB. Sin imagen, la marca se oculta.',
    choose: 'Elegir imagen',
    replace: 'Reemplazar',
    preview: 'Vista previa actual',
    clear: 'Quitar imagen',
    unsupportedType: 'Este formato de archivo no es compatible. Elija una imagen PNG, JPEG, WebP, SVG, GIF o AVIF.',
    tooLarge: 'Esta imagen supera 1 MiB. Elija una imagen más pequeña.',
    unreadable: 'No se pudo abrir esta imagen. Es posible que el archivo esté dañado. Elija otra imagen.',
    saveError: 'El navegador no pudo guardar la preferencia de imagen.',
  },
  fr: {
    sectionTitle: 'Marque de la barre latérale',
    image: 'Image de marque',
    hint: 'Choisissez une image locale de 1 Mio maximum. Sans image, la marque est masquée.',
    choose: 'Choisir une image',
    replace: 'Remplacer',
    preview: 'Aperçu actuel',
    clear: 'Supprimer l’image',
    unsupportedType: 'Ce format de fichier n’est pas pris en charge. Choisissez une image PNG, JPEG, WebP, SVG, GIF ou AVIF.',
    tooLarge: 'Cette image dépasse 1 Mio. Choisissez une image plus petite.',
    unreadable: 'Impossible d’ouvrir cette image. Le fichier est peut-être endommagé. Choisissez une autre image.',
    saveError: 'Le navigateur n’a pas pu enregistrer ce réglage.',
  },
  pt: {
    sectionTitle: 'Marca da barra lateral',
    image: 'Imagem da marca',
    hint: 'Escolha uma imagem local de até 1 MiB. Sem imagem, a marca fica oculta.',
    choose: 'Escolher imagem',
    replace: 'Substituir',
    preview: 'Pré-visualização atual',
    clear: 'Remover imagem',
    unsupportedType: 'Este formato de arquivo não é compatível. Escolha uma imagem PNG, JPEG, WebP, SVG, GIF ou AVIF.',
    tooLarge: 'Esta imagem tem mais de 1 MiB. Escolha uma imagem menor.',
    unreadable: 'Não foi possível abrir esta imagem. O arquivo pode estar danificado. Escolha outra imagem.',
    saveError: 'O navegador não conseguiu salvar a preferência de imagem.',
  },
  ru: {
    sectionTitle: 'Бренд боковой панели',
    image: 'Изображение бренда',
    hint: 'Выберите локальное изображение до 1 МиБ. Без изображения бренд скрыт.',
    choose: 'Выбрать изображение',
    replace: 'Заменить',
    preview: 'Текущий предпросмотр',
    clear: 'Удалить изображение',
    unsupportedType: 'Этот формат файла не поддерживается. Выберите изображение PNG, JPEG, WebP, SVG, GIF или AVIF.',
    tooLarge: 'Размер изображения превышает 1 МиБ. Выберите изображение меньшего размера.',
    unreadable: 'Не удалось открыть изображение. Возможно, файл повреждён. Выберите другое изображение.',
    saveError: 'Не удалось сохранить настройку изображения в браузере.',
  },
} satisfies Record<string, Record<OwnLabel, string>>)

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    [NS]: OwnLabel | 'localOnly'
  }
}
