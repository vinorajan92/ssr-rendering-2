window.bookingWidget = {};

window.bookingWidget.init = function(host, element){
    var iframe = document.createElement('iframe');
    iframe.src = host + '?configurl=' + encodeURIComponent(element.dataset.config);
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.style.border = 'none';
    element.appendChild(iframe);
}