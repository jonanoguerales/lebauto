import Image from "next/image";
import { formatMetres } from "../car-detail.specs";
import type { CarDetail } from "../car-detail.vm";

const LINE = "absolute bg-slate-400";

// Siluetas con sus cotas. Cada cota sale solo si se conoce la medida: de lado, la longitud; de frente, anchura y altura.
export function CarDimensionFigures({ lengthMm, widthMm, heightMm }: Pick<CarDetail, "lengthMm" | "widthMm" | "heightMm">) {
  return (
    <div className="flex flex-row justify-center items-end w-full max-w-lg mx-auto gap-x-6 sm:gap-x-8 md:gap-x-10 lg:gap-x-12 mb-6 px-8">
      {lengthMm !== undefined && (
        <DimensionFigure
          svgSrc="/icons/car-side-silhouette.svg"
          sizes="(max-width: 767px) 55vw, 200px"
          label="Longitud"
          millimetres={lengthMm}
          figureClasses="w-[60%] xs:w-[55%]"
          aspectRatioClass="aspect-[2.5/1]"
        />
      )}
      {(widthMm !== undefined || heightMm !== undefined) && (
        <div className="relative flex items-center w-[40%] xs:w-[45%]">
          <DimensionFigure
            svgSrc="/icons/car-front-silhouette.svg"
            sizes="(max-width: 767px) 40vw, 160px"
            label="Anchura"
            millimetres={widthMm}
            figureClasses="w-full"
            aspectRatioClass="aspect-[1.5]"
          />
          {heightMm !== undefined && <HeightCue millimetres={heightMm} />}
        </div>
      )}
    </div>
  );
}

// La silueta es decorativa: el dato es la medida, que lleva su nombre («Longitud: …») para lectores de pantalla.
function DimensionFigure({ svgSrc, sizes, label, millimetres, figureClasses, aspectRatioClass }: {
  svgSrc: string;
  sizes: string;
  label: string;
  millimetres?: number;
  figureClasses: string;
  aspectRatioClass: string;
}) {
  return (
    <div className={`flex flex-col items-center ${figureClasses}`}>
      <div className={`relative w-full ${aspectRatioClass} mb-1.5`}>
        <Image src={svgSrc} alt="" fill sizes={sizes} className="object-contain" />
        {millimetres !== undefined && (
          <div className="absolute inset-x-0 bottom-[-4px] h-[8px]">
            <div className={`${LINE} h-[1.5px] left-px right-px top-1/2 -translate-y-1/2`}></div>
            <div className={`${LINE} w-[1.5px] h-full left-0 top-0`}></div>
            <div className={`${LINE} w-[1.5px] h-full right-0 top-0`}></div>
          </div>
        )}
      </div>
      {millimetres !== undefined && (
        <p className="text-sm font-medium text-slate-700 mt-1">
          <span className="sr-only">{label}: </span>{formatMetres(millimetres)}
        </p>
      )}
    </div>
  );
}

function HeightCue({ millimetres }: { millimetres: number }) {
  return (
    <>
      <div className="absolute top-[calc(5%)] bottom-[calc(22%)] right-[-12px] w-[6px]">
        <div className={`${LINE} h-full w-[1.5px] left-1/2 -translate-x-1/2`}></div>
        <div className={`${LINE} w-full h-[1.5px] top-0 left-0`}></div>
        <div className={`${LINE} w-full h-[1.5px] bottom-0 left-0`}></div>
      </div>
      <p className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+13px)] rotate-180 [writing-mode:vertical-rl] whitespace-nowrap text-sm font-medium text-slate-700">
        <span className="sr-only">Altura: </span>{formatMetres(millimetres)}
      </p>
    </>
  );
}
