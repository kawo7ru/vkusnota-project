ymaps.ready(initMap);

function initMap() {
    const myMap = new ymaps.Map("map", {
        center: [55.751574, 37.573856],
        zoom: 16
    });
    
    const placemark = new ymaps.Placemark([55.751574, 37.573856], {
        hintContent: 'ВкусНота',
        balloonContent: `
            <div style="padding: 10px;">
                <h3>ВкусНота</h3>
                <p>📍 ул. Арбат, 15</p>
                <p>📞 +7 (999) 123-45-67</p>
                <p>🕐 Пн-Пт: 10:00 - 20:00</p>
            </div>
        `
    }, {
        preset: 'islands#brownFoodIcon'
    });
    
    myMap.geoObjects.add(placemark);
}