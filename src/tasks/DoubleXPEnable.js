const { ScheduledTask } = require('@sapphire/plugin-scheduled-tasks');
const axios = require('axios');

const GUILD_ID = '370708369951948800';
const ALERT_CHANNEL = '1146206785510834296'
const MIN = 30;
const MAX = 60;

export class DoubleXPEnable extends ScheduledTask {
    constructor(context, options) {
        super(context, {
            ...options,
            pattern: '0 0 * * 6' // Every Saturday at midnight UTC
        });
    };

    async changeMultiplier(guild) {
        await axios.patch(`https://api.tatsu.gg/v2/guilds/${guild}/reward-settings`, {
            'score': {
                min: MIN,
                max: MAX
            }
        },
        {
            headers: {
                'Authorization': process.env.TATSU,
                'Content-Type': 'application/json',
            },
        });
    };

    async sendAlert(channel) {
        channel.send('Enabled double XP');
    };

    async run() {
        let guild = this.container.client.guilds.cache.get(GUILD_ID);
        let channel = guild.channels.cache.get(ALERT_CHANNEL);
        await this.changeMultiplier(GUILD_ID).then(this.sendAlert(channel));
    };
}

module.exports = { DoubleXPEnable };