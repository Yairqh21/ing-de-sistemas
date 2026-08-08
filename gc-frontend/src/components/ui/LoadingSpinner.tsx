import React from "react";
import { LoaderInternal } from "../common/Loaders/LoaderInternal";

interface LoadingProps {
    text?: string;
}

const Loading: React.FC<LoadingProps> = ({
    text = "Cargando...",
}) => {
    return (
        <div className="flex justify-center items-center gap-2 text-gray-500">
            <LoaderInternal/>
            {text}
        </div>

    );
};

export default Loading;
