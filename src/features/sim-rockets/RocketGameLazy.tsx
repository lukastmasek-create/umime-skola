"use client";

import dynamic from "next/dynamic";
import { SimErrorBoundary, SimLoading } from "../sim-common/SimErrorBoundary";
import { T } from "./text";

// Simulace a plátno se stahují až na této stránce.
const RocketGame = dynamic(() => import("./RocketGame").then((m) => m.RocketGame), {
  ssr: false,
  loading: () => <SimLoading label={T.loading} />,
});

export function RocketGameLazy() {
  return (
    <SimErrorBoundary title={T.errorTitle} retryLabel={T.retry} detailLabel={T.errorDetail}>
      <RocketGame />
    </SimErrorBoundary>
  );
}
