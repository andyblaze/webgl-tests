export default class Config {
    constructor(wnd) {
        this.innerW = wnd.innerWidth;
        this.innerH = wnd.innerHeight;
        this.aspect = this.innerW / this.innerH;
    }
}
