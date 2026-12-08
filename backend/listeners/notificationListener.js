const events = require('../events/parcelEvents');
events.on('parcel-booked',async data => {
  const stamp = () => new Date().toISOString();
  try {
    console.log(`[NOTIFY] start ${stamp()} SMS to ${data.email} for ${data.trackingId}`);
    await new Promise(resolve=>setTimeout(resolve,2000));
    console.log(`[NOTIFY] done ${stamp()} Parcel ${data.trackingId}`);
  } catch(err) { console.error('[NOTIFY] error',err.message); }
});
