(() => {
  const block = document.querySelector('.ezbe-booking');
  if (!block) return;

  const { lang, hotelCode } = block.dataset;
  const localPage = location.protocol === 'http:' || location.protocol === 'https:';
  const params = new URLSearchParams(location.search);
  const matchingHotel = params.get('hotel_code') === hotelCode;
  const hasSearch = ['check_in', 'check_out', 'num_of_rooms', 'num_of_adults'].every(name => params.get(name));
  if (localPage && matchingHotel && (hasSearch || params.get('call_back') === '1')) {
    // Normalize the Simplified Chinese value produced by the vendor date picker.
    params.set('lang', lang);
    params.set('currency', 'VND');
    history.replaceState(null, '', location.pathname + '?' + params + location.hash);
    if (typeof window.initBookingEngine === 'function') {
      const header = document.querySelector('.site-head');
      const sticky = header && getComputedStyle(header).position === 'sticky';
      window.initBookingEngine({
        target: '#room-list',
        scrollToTop: false,
        marginTop: sticky ? header.offsetHeight : 0
      });
    }
  }
  if (typeof window.initBookingForm === 'function') {
    const styles = getComputedStyle(document.documentElement);
    window.initBookingForm({
      hotel: [{ hotelName: 'Hoa Phủ Airport Hotel', hotelCode }],
      target: '.booking-form',
      path: localPage ? location.pathname : 'https://booking.ezcms.vn/hotel/BeDetailHotel',
      lang,
      background: styles.getPropertyValue('--card-background').trim() || '#FFFCF7',
      buttonBackground: styles.getPropertyValue('--primary').trim() || '#801C26',
      buttonTextColor: '#FFFFFF',
      textColor: styles.getPropertyValue('--text-primary').trim() || '#302620'
    });
  }
})();
