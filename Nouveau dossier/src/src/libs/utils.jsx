import { FileImage, FileText, Image, Printer } from "lucide-react";

export const serviceTypes = [
    { value: 'photocopy', label: 'Photocopie', icon: <FileText size={20} /> },
    { value: 'printing_a4', label: 'Impression A4', icon: <FileImage size={20} /> },
    { value: 'printing_a3', label: 'Impression A3', icon: <FileImage size={20} /> },
    { value: 'banner', label: 'Banderole', icon: <Image size={20} /> },
    { value: 'flyer', label: 'Flyer', icon: <FileText size={20} /> },
    { value: 'business_card', label: 'Carte de Visite', icon: <FileText size={20} /> },
    { value: 'poster', label: 'Affiche', icon: <Image size={20} /> },
    { value: 'booklet', label: 'Brochure', icon: <FileText size={20} /> },
    { value: 'other', label: 'Autre', icon: <Printer size={20} /> }
  ];

export const paperSizes = [
    { value: 'A4', label: 'A4 (21 x 29.7 cm)' },
    { value: 'A3', label: 'A3 (29.7 x 42 cm)' },
    { value: 'A5', label: 'A5 (14.8 x 21 cm)' },
    { value: 'A6', label: 'A6 (10.5 x 14.8 cm)' },
    { value: 'Letter', label: 'Letter (21.6 x 27.9 cm)' },
    { value: 'Legal', label: 'Legal (21.6 x 35.6 cm)' },
    { value: 'custom', label: 'Format personnalisé' }
  ];

export const colorOptions = [
    { value: 'bw', label: 'Noir et Blanc' },
    { value: 'color', label: 'Couleur' },
    { value: 'both', label: 'Noir & Blanc + Couleur' }
  ];