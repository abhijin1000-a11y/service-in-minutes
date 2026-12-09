import React, { useState } from 'react';
import { Check, Download, FileText, Printer, X } from 'lucide-react';
import { Booking } from '../types';

interface BiltyModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const BiltyModal: React.FC<BiltyModalProps> = ({ booking, onClose }) => {
  const [downloaded, setDownloaded] = useState(false);

  if (!booking) return null;

  const handleDownloadFile = () => {
    const htmlDoc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>SIM Bilty - ${booking.id}</title>
<style>
  body { font-family: Arial, sans-serif; color: #111B21; padding: 32px; max-width: 720px; margin: 0 auto; }
  .header { background: #075E54; color: #fff; padding: 20px 24px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; }
  .box { border: 1px solid #D1D7DB; border-radius: 10px; padding: 20px; margin-top: 16px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .label { font-size: 12px; color: #54656F; }
  .val { font-size: 15px; font-weight: bold; margin-top: 2px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1 style="margin:0;font-size:20px;">SIM - Service In Minutes Pvt Ltd</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#D9FDD3;">Official Digital Lorry Receipt (Bilty) &amp; Raseed</p>
    </div>
    <div style="text-align:right;">
      <div style="font-size:12px;color:#D9FDD3;">LR / Booking ID</div>
      <div style="font-size:18px;font-weight:bold;">${booking.id}</div>
    </div>
  </div>
  <div class="box grid">
    <div><div class="label">Route</div><div class="val">${booking.routeLabel}</div></div>
    <div><div class="label">Date</div><div class="val">${booking.dateLabel} (${booking.isoDate})</div></div>
    ${booking.pickupAddress ? `<div><div class="label">Pickup Address</div><div class="val">${booking.pickupAddress}</div></div>` : ''}
    ${booking.dropAddress ? `<div><div class="label">Drop Address</div><div class="val">${booking.dropAddress}</div></div>` : ''}
    <div><div class="label">Truck Type</div><div class="val">${booking.truckType}</div></div>
    <div><div class="label">Vehicle No.</div><div class="val">${booking.vehicleNumber}</div></div>
    <div><div class="label">Driver Name</div><div class="val">${booking.driverName} (${booking.driverPhone})</div></div>
    <div><div class="label">Material &amp; Weight</div><div class="val">${booking.material} (${booking.weightTons})</div></div>
    <div><div class="label">Freight Amount</div><div class="val">Rs ${booking.fareAmount}</div></div>
    <div><div class="label">Payment Status</div><div class="val">${booking.paymentMode}</div></div>
  </div>
  <p style="font-size:12px;color:#54656F;margin-top:20px;">Digitally verified by SIM - Service In Minutes Pvt Ltd. Valid for transit &amp; GST accounting.</p>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SIM_Bilty_${booking.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bilty-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="bilty-modal-title" className="text-base font-bold truncate">
                Digital Bilty &amp; Raseed · {booking.id}
              </h2>
              <p className="text-xs text-[#D9FDD3] truncate">
                SIM - Service In Minutes Pvt Ltd
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Bilty Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 wa-wallpaper">
          {/* Formatted Bilty Sheet */}
          <div className="rounded-2xl rounded-tl-sm border border-[#E9EDEF] bg-white p-4 space-y-3.5 shadow-xs">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E9EDEF]">
              <div>
                <div className="text-xs font-semibold text-[#008069]">
                  CONSIGNMENT NOTE / BILTY
                </div>
                <div className="text-lg font-extrabold text-[#111B21] font-mono-num mt-0.5">
                  LR #{booking.id}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#54656F]">Date</div>
                <div className="text-sm font-bold text-[#111B21] tabular-nums">
                  {booking.dateLabel} ({booking.isoDate})
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-[#54656F]">Route</div>
                <div className="font-bold text-[#111B21] mt-0.5">{booking.routeLabel}</div>
              </div>
              <div>
                <div className="text-xs text-[#54656F]">Truck &amp; Number</div>
                <div className="font-bold text-[#111B21] mt-0.5">{booking.truckType}</div>
                <div className="text-xs font-mono-num text-[#54656F]">{booking.vehicleNumber}</div>
              </div>
              <div>
                <div className="text-xs text-[#54656F]">Material &amp; Weight</div>
                <div className="font-semibold text-[#111B21] mt-0.5">{booking.material}</div>
                <div className="text-xs text-[#54656F] tabular-nums">{booking.weightTons}</div>
              </div>
              <div>
                <div className="text-xs text-[#54656F]">Driver</div>
                <div className="font-semibold text-[#111B21] mt-0.5">{booking.driverName}</div>
                <div className="text-xs font-mono-num text-[#54656F]">{booking.driverPhone}</div>
              </div>
              {booking.pickupAddress && (
                <div>
                  <div className="text-xs text-[#54656F]">Pickup Address</div>
                  <div className="font-semibold text-[#111B21] mt-0.5 text-xs">{booking.pickupAddress}</div>
                </div>
              )}
              {booking.dropAddress && (
                <div>
                  <div className="text-xs text-[#54656F]">Drop Address</div>
                  <div className="font-semibold text-[#111B21] mt-0.5 text-xs">{booking.dropAddress}</div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E9EDEF] rounded-xl bg-[#D9FDD3] p-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#075E54] font-semibold">Total Freight (Raseed)</div>
                <div className="text-xl font-extrabold text-[#111B21] tabular-nums">
                  Rs {booking.fareAmount.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#54656F]">Payment Status</div>
                <div className="text-sm font-bold text-[#075E54] mt-0.5">
                  {booking.paymentMode}
                </div>
              </div>
            </div>
          </div>

          {downloaded && (
            <div
              role="status"
              className="rounded-xl bg-[#D9FDD3] border border-[#BBEBC0] px-3.5 py-2.5 text-sm font-semibold text-[#075E54] flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>SIM_Bilty_{booking.id}.html download ho gayi!</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#E9EDEF] bg-[#F0F2F5] flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[46px] px-4 rounded-full border border-[#D1D7DB] bg-white hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadFile}
            className="flex-1 min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Bilty
          </button>
        </div>
      </div>
    </div>
  );
};
