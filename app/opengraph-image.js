import { ImageResponse } from 'next/og';

// Share image for WhatsApp / Facebook / LinkedIn / X link previews.
export const alt = 'Networking Tours & Travels — Taxi Service in Bangalore';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(160deg, #0F2E1E 0%, #14432B 55%, #1D5B3A 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, letterSpacing: 2, color: '#7FD9AE' }}>
          NETWORKING TOURS &amp; TRAVELS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>Taxi Service in Bangalore</div>
          <div style={{ marginTop: 22, fontSize: 34, color: 'rgba(255,255,255,0.82)' }}>
            Airport · Local · Outstation · One Way · Tempo Traveller · Bus
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 30 }}>
          <div style={{ display: 'flex', background: '#FF7A30', padding: '14px 30px', borderRadius: 999, fontWeight: 700 }}>
            Pay after your ride
          </div>
          <div style={{ display: 'flex', fontWeight: 700 }}>079756 30631</div>
        </div>
      </div>
    ),
    size
  );
}
