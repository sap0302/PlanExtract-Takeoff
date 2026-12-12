"use client";

import { CalibrationDistanceDialog } from "./calibration-distance-dialog";
import { PropertiesDialog, type MeasurementStyle } from "./properties-dialog";
import { ScaleDialog } from "./scale-dialog";
import type { PendingScaleSettings } from "../types";

export function MeasureDialogs({
  showCalibrationDialog,
  calibrationDistance,
  onDistanceChange,
  onSubmitCalibration,
  onCancelCalibration,
  showScaleDialog,
  onCloseScaleDialog,
  onConfirmStandard,
  showAreaProperties,
  showLinearProperties,
  showCountProperties,
  areaStyle,
  linearStyle,
  countStyle,
  onCloseArea,
  onCloseLinear,
  onCloseCount,
  onConfirmArea,
  onConfirmLinear,
  onConfirmCount,
}: {
  showCalibrationDialog: boolean;
  calibrationDistance: string;
  onDistanceChange: (value: string) => void;
  onSubmitCalibration: () => void;
  onCancelCalibration: () => void;
  showScaleDialog: boolean;
  onCloseScaleDialog: () => void;
  onConfirmStandard: (settings: PendingScaleSettings) => void;
  showAreaProperties: boolean;
  showLinearProperties: boolean;
  showCountProperties: boolean;
  areaStyle: MeasurementStyle;
  linearStyle: MeasurementStyle;
  countStyle: MeasurementStyle;
  onCloseArea: () => void;
  onCloseLinear: () => void;
  onCloseCount: () => void;
  onConfirmArea: (style: MeasurementStyle) => void;
  onConfirmLinear: (style: MeasurementStyle) => void;
  onConfirmCount: (style: MeasurementStyle) => void;
}) {
  return (
    <>
      {showCalibrationDialog && (
        <CalibrationDistanceDialog
          distance={calibrationDistance}
          onDistanceChange={onDistanceChange}
          onConfirm={onSubmitCalibration}
          onCancel={onCancelCalibration}
        />
      )}
      <ScaleDialog
        open={showScaleDialog}
        onClose={onCloseScaleDialog}
        onConfirmStandard={onConfirmStandard}
      />
      <PropertiesDialog
        open={showAreaProperties}
        toolLabel="Area"
        value={areaStyle}
        onClose={onCloseArea}
        onConfirm={onConfirmArea}
      />
      <PropertiesDialog
        open={showLinearProperties}
        toolLabel="Linear"
        value={linearStyle}
        onClose={onCloseLinear}
        onConfirm={onConfirmLinear}
      />
      <PropertiesDialog
        open={showCountProperties}
        toolLabel="New Count"
        value={countStyle}
        showShape
        onClose={onCloseCount}
        onConfirm={onConfirmCount}
      />
    </>
  );
}
