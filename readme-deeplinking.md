В терминале выполняем команды (adb обычно идет в комплекте с android studio, так что должно получиться), вместо exp://192.168.0.91:8081 у вас может быть другое значение (посмотрите в консоли, где запущен metro сервер - › Opening exp://192.168.0.91:8081 on Pixel_9a)

# Товар
adb shell am start -W -a android.intent.action.VIEW -d "exp://10.6.24.165:8081/--/product/2"

# Корзина
adb shell am start -W -a android.intent.action.VIEW -d "exp://192.168.0.91:8081/--/cart"

# Каталог
adb shell am start -W -a android.intent.action.VIEW -d "exp://10.6.24.165:8081/--/catalog"