import type { ReactNode } from 'react';
import { BottlesProvider } from './BottlesContext';

export enum Feature {
    BOTTLES = 'bottles',
}

type FeatureType = Feature;

interface LayeredProvidersProps {
    children: ReactNode;
    features: FeatureType[];
}



export function LayeredProviders({ children, features }: LayeredProvidersProps) {
    // Start with the children
    let content = children;

    // Envuelve el contenido en los providers necesarios (en orden inverso)
    for (let i = features.length - 1; i >= 0; i--) {
        const feature = features[i];

        switch (feature) {
            case Feature.BOTTLES:
                content = <BottlesProvider>{content}</BottlesProvider>;
                break;
            default:
                console.error(`¡Feature desconocida: ${feature}!`);
                break;
        }
    }

    return <>{content}</>;
}