"use client";

import dynamic from "next/dynamic";
import { SimErrorBoundary, SimLoading } from "../sim-common/SimErrorBoundary";
import { T } from "./text";

// Plátno a řešič se stahují až na této stránce.
const BridgeGame = dynamic(() => import("./BridgeGame").then((m) => m.BridgeGame), {
  ssr: false,
  loading: () => <SimLoading label={T.loading} />,
});

export function BridgeGameLazy() {
  return (
    <SimErrorBoundary title={T.errorTitle} retryLabel={T.retry} detailLabel={T.errorDetail}>
      <BridgeGame />
    </SimErrorBoundary>
  );
}
