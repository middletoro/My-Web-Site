// global var
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
/**
 * @type {Map<String, String>}
 */
let vars = new Map();
/**
 * 
 * @param {string} batstr 
 * @param {TransformStream<string,string>} stdin 
 * @param {TransformStream<string,string>} stdout
 */
async function run_script(batstr, stdin, stdout) {
    
    const a = stdout.writable.getWriter();
    const b = stdin.readable.getReader();
    /**
     * @type {string[]}
     */
    const cmds = batstr.split("\n");
    for (let i = 0; i < cmds.length; i++) {
        const cw = cmds[i].trim().split(' ');
        if (cw.length >= 1) {
            switch(cw[0]) {
                case ".comm": break;
                case ".set": if (cw.length == 3) set(cw[1], cw[2]); else a.write("関数がありません。"); break;
                case ".echor": if (cw.length >= 2) echo(cw.slice(1), true, a);break;
                case ".echo": if (cw.length >= 2) echo(cw.slice(1), false, a);break;
                case ".echov": if (cw.length == 2) echo([vars.get(cw[1])], false, a); break;
                case ".printchar": if (cw.length == 2) {t = parseInt(cw[1]); if (!isNaN(t)) echo([String.fromCharCode(t)], false, a);}break;
                case ".getline": if (cw.length == 2) {
                    let s = "";
                    while (true) {
                        var e = await b.read();
                        if (e.value.at(e.value.length  - 1) == '\n' || e.value.at(e.value.length  - 1) == "\r") {
                            s += e.value;
                            break;
                        }
                        else {
                            s += e.value;
                        }
                    }
                    vars.set(cw[1], s.trim());
                }
                break;
                case ".math": 
                    if (cw.length == 5) {
                        const sa = parseInt(vars.get(cw[1]));
                        const sb = parseInt(vars.get(cw[3]));
                        let res = 0;
                        switch (cw[2]) {
                            case "+": res = sa + sb; break;
                            case "-": res = sa - sb; break;
                            case "*": res = sa * sb; break;
                            case "/": res = sa / sb; break;
                            case "^": res = sa ** sb; break;
                        }
                        vars.set(cw[4], res.toString());
                    }
                break;
                case ".sleep": if (cw.length == 2) sleep(parseInt(cw[1]));break;
            }
        }
    } 
}
/**
 * 
 * @param {string} kname 
 * @param {string} value 
 */
function set(kname, value) {
    vars.set(kname,value);
}
/**
 * 
 * @param {string[]} value 
 * @param {bool} isreturn
 * @param {WritableStreamDefaultWriter<string>} stream
 */
function echo(value, isreturn, stream) {
    stream.write(value.join(" "));
    if (isreturn) stream.write("\n");
}