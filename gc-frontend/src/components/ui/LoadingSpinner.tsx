import React from "react";

interface LoadingProps {
    text?: string;
}

const Loading: React.FC<LoadingProps> = ({
    text = "Cargando...",
}) => {
    return (
        <div className="flex justify-center items-center gap-2 text-gray-500">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#01D69D]"></div>
            {text}
        </div>

    );
};

export default Loading;
